const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const authVerify = require('../middleware/authVerify'); // Your JWT validation middleware

// GET /api/member/profile-dashboard
router.get('/profile-dashboard', authVerify, async (req, res) => {
  const userId = req.user.id; // Extracted from verified JWT token
  const userRole = req.user.role; // 'adult_student' or 'parent'

  try {
    let studentDataQuery = '';
    
    if (userRole === 'adult_student') {
      // Pull student profile, active membership info, and branch registration tokens directly linked to this user account
      studentDataQuery = `
        SELECT 
          s.id AS student_id, s.first_name, s.last_name, s.current_rank, s.status AS student_status,
          br.qr_check_in_token, br.payment_due, br.registration_status,
          b.name AS branch_name,
          sm.status AS membership_status, sm.remaining_sessions, sm.end_date,
          p.name AS package_name
        FROM public.students s
        LEFT JOIN public.branch_registrations br ON s.id = br.student_id
        LEFT JOIN public.branches b ON br.branch_id = b.id
        LEFT JOIN public.student_memberships sm ON s.id = sm.student_id AND sm.status = 'active'
        LEFT JOIN public.packages p ON sm.package_id = p.id
        WHERE s.user_id = $1;
      `;
    } else if (userRole === 'parent') {
      // Pull all children/minors managed by this parent account
      studentDataQuery = `
        SELECT 
          s.id AS student_id, s.first_name, s.last_name, s.current_rank, s.status AS student_status,
          br.qr_check_in_token, br.payment_due, br.registration_status,
          b.name AS branch_name,
          sm.status AS membership_status, sm.remaining_sessions, sm.end_date,
          p.name AS package_name
        FROM public.students s
        LEFT JOIN public.branch_registrations br ON s.id = br.student_id
        LEFT JOIN public.branches b ON br.branch_id = b.id
        LEFT JOIN public.student_memberships sm ON s.id = sm.student_id AND sm.status = 'active'
        LEFT JOIN public.packages p ON sm.package_id = p.id
        WHERE s.user_id = $1 OR s.emergency_contact_phone = (SELECT email FROM public.users WHERE id = $1); 
        -- Fallback check for link: can customize mapping as needed
      `;
    } else {
      return res.status(403).json({ error: "Unauthorized role access." });
    }

    const profileResult = await pool.query(studentDataQuery, [userId]);

    // Gather recent transaction receipts for history transparency
    const transactionQuery = `
      SELECT id, amount, payment_method, reference_number, status, created_at
      FROM public.payment_transactions
      WHERE student_id IN (SELECT id FROM public.students WHERE user_id = $1)
      ORDER BY created_at DESC LIMIT 5;
    `;
    const transactionResult = await pool.query(transactionQuery, [userId]);

    res.json({
      success: true,
      role: userRole,
      profiles: profileResult.rows,
      recentTransactions: transactionResult.rows
    });

  } catch (err) {
    console.error("Error reading student workspace payload:", err);
    res.status(500).json({ error: "Failed to assemble student panel states." });
  }
});


// GET /api/member/classes - Fetch scheduled classes for the member's registered branch(es)
router.get('/classes', authVerify, async (req, res) => {
  const userId = req.user.id;

  try {
    const calendarQuery = `
      SELECT 
        c.id AS class_id,
        c.name AS class_name,
        to_char(c.start_time, 'HH:12:MI AM') AS start_time,
        to_char(c.end_time, 'HH:12:MI AM') AS end_time,
        c.day_of_week,
        s.name AS sport_name,
        s.icon_type,
        u.first_name AS coach_first_name,
        u.last_name AS coach_last_name,
        b.name AS branch_name
      FROM public.classes c
      JOIN public.sports s ON c.sport_id = s.id
      LEFT JOIN public.users u ON c.coach_id = u.id
      JOIN public.branches b ON c.branch_id = b.id
      WHERE c.branch_id IN (
        SELECT br.branch_id 
        FROM public.branch_registrations br
        JOIN public.students st ON br.student_id = st.id
        WHERE st.user_id = $1
      )
      ORDER BY c.day_of_week, c.start_time;
    `;

    const result = await pool.query(calendarQuery, [userId]);
    res.json({ success: true, classes: result.rows });
  } catch (err) {
    console.error("Error fetching calendar class schedule:", err);
    res.status(500).json({ error: "Failed to pull class schedule records." });
  }
});

module.exports = router;