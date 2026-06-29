const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { authenticatejwt } = require('../middleware/authVerify');

// 1. GET /api/attendance/roster/:branch_id - Get student roster for manual check-in
router.get('/roster/:branch_id', authenticatejwt, async (req, res) => {
  try {
    const { branch_id } = req.params;
    const rosterQuery = `
      SELECT s.id AS student_id, s.first_name, s.last_name, s.current_rank,
             sm.remaining_sessions, sm.status AS membership_status
      FROM public.students s
      JOIN public.branch_registrations br ON s.id = br.student_id
      LEFT JOIN public.student_memberships sm ON s.id = sm.student_id AND sm.status = 'active'
      WHERE br.branch_id = $1 AND br.registration_status = 'active'
      ORDER BY s.last_name, s.first_name;
    `;
    const result = await pool.query(rosterQuery, [branch_id]);
    res.json({ success: true, roster: result.rows });
  } catch (err) {
    console.error("Error fetching branch roster:", err);
    res.status(500).json({ error: "Failed to load class roster data." });
  }
});

// 2. POST /api/attendance/check-in - Unified endpoint for QR scan or manual click
router.post('/check-in', authenticatejwt, async (req, res) => {
  const { qr_token, student_id, branch_id, class_id } = req.body;
  
  if (!branch_id) {
    return res.status(400).json({ error: "Branch identification context required." });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    let studentId = student_id;
    let studentName = "";

    // If QR code path is used, resolve token to find the student ID
    if (qr_token) {
      const tokenQuery = `
        SELECT br.student_id, s.first_name, s.last_name 
        FROM public.branch_registrations br
        JOIN public.students s ON br.student_id = s.id
        WHERE br.qr_check_in_token = $1 AND br.branch_id = $2;
      `;
      const tokenRes = await client.query(tokenQuery, [qr_token, branch_id]);
      if (tokenRes.rows.length === 0) {
        await client.query('ROLLBACK');
        return res.status(404).json({ error: "Invalid or unrecognized digital check-in pass." });
      }
      studentId = tokenRes.rows[0].student_id;
      studentName = `${tokenRes.rows[0].first_name} ${tokenRes.rows[0].last_name}`;
    }

    // Fallback info collection if manually checking in by ID
    if (!qr_token && studentId) {
      const infoRes = await client.query("SELECT first_name, last_name FROM public.students WHERE id = $1", [studentId]);
      if (infoRes.rows.length > 0) {
        studentName = `${infoRes.rows[0].first_name} ${infoRes.rows[0].last_name}`;
      }
    }

    // Fetch and check active prepaid lesson bundles/packages
    const membershipQuery = `
      SELECT id, remaining_sessions 
      FROM public.student_memberships 
      WHERE student_id = $1 AND status = 'active' FOR UPDATE;
    `;
    const memRes = await client.query(membershipQuery, [studentId]);

    // Optional Check: Warn if they have no remaining sessions left
    if (memRes.rows.length > 0 && memRes.rows[0].remaining_sessions !== null) {
      const currentSessions = memRes.rows[0].remaining_sessions;
      if (currentSessions <= 0) {
        await client.query('ROLLBACK');
        return res.status(400).json({ error: `Check-in denied. ${studentName} has 0 sessions left.` });
      }
      
      // Decrement counter limit by 1 session
      await client.query(
        "UPDATE public.student_memberships SET remaining_sessions = remaining_sessions - 1 WHERE id = $1",
        [memRes.rows[0].id]
      );
    }

    // Log tracking timestamp directly into public.attendance_logs table
    const logQuery = `
      INSERT INTO public.attendance_logs (student_id, branch_id, class_id, checked_in_at)
      VALUES ($1, $2, $3, NOW()) RETURNING id;
    `;
    await client.query(logQuery, [studentId, branch_id, class_id || null]);

    await client.query('COMMIT');
    res.json({ 
      success: true, 
      message: `Successfully checked in ${studentName || 'Student'}.`,
      student_id: studentId
    });

  } catch (err) {
    await client.query('ROLLBACK');
    console.error("Critical error recording check-in logic state:", err);
    res.status(500).json({ error: "Failed to log attendance session." });
  } finally {
    client.release();
  }
});

module.exports = router;