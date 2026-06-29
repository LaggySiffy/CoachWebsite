const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const crypto = require('crypto');
const pool = require('../config/db');

// POST /api/auth/gym-signup
router.post('/gym-signup', async (req, res) => {
  const { gym_name, email, password, first_name, last_name, owner_first_name, owner_last_name } = req.body;
  const ownerFirstName = first_name || owner_first_name;
  const ownerLastName = last_name || owner_last_name;

  if (!gym_name || !email || !password || !ownerFirstName || !ownerLastName) {
    return res.status(400).json({ error: 'Missing required gym onboarding fields.' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    const userQuery = `
      INSERT INTO public.users (email, password_hash, first_name, last_name, role)
      VALUES ($1, $2, $3, $4, 'owner')
      RETURNING id;
    `;
    const userResult = await client.query(userQuery, [email.toLowerCase().trim(), passwordHash, ownerFirstName, ownerLastName]);
    const ownerId = userResult.rows[0].id;

    const gymQuery = `
      INSERT INTO public.gyms (name, managed_by, status)
      VALUES ($1, $2, 'pending')
      RETURNING id, name, status;
    `;
    const gymResult = await client.query(gymQuery, [gym_name, ownerId]);

    await client.query('UPDATE public.users SET academy_id = $1 WHERE id = $2;', [gymResult.rows[0].id, ownerId]);

    await client.query('COMMIT');
    res.status(201).json({
      message: 'Registration received! Profile submitted to website admin for structural review.',
      gym: gymResult.rows[0],
      owner_id: ownerId
    });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Gym registration error:', err);
    if (err.code === '23505') return res.status(400).json({ error: 'Email address already registered.' });
    res.status(500).json({ error: 'Internal server error during gym registration.' });
  } finally {
    client.release();
  }
});

// POST /api/auth/member-signup
router.post('/member-signup', async (req, res) => {
  const { 
    email, 
    password, 
    first_name, 
    last_name, 
    role, // 'adult_student' or 'parent'
    gym_id, 
    branch_id,
    birthdate,
    emergency_name,
    emergency_phone
  } = req.body;

  // Basic validation
  if (!email || !password || !first_name || !last_name || !role || !gym_id || !branch_id) {
    return res.status(400).json({ error: "Missing required registration parameters." });
  }

  const client = await pool.connect();
  try {
    // Start transaction block
    await client.query('BEGIN');

    // 1. Check if user already exists
    const userCheck = await client.query('SELECT id FROM public.users WHERE email = $1', [email]);
    if (userCheck.rows.length > 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: "An account with this email address already exists." });
    }

    // 2. Hash password
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    // 3. Insert into public.users table
    const userInsertQuery = `
      INSERT INTO public.users (academy_id, email, password_hash, first_name, last_name, role)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id;
    `;
    const userResult = await client.query(userInsertQuery, [gym_id, email, passwordHash, first_name, last_name, role]);
    const newUserId = userResult.rows[0].id;

    // 4. Insert into public.students profile table
    const studentInsertQuery = `
      INSERT INTO public.students (primary_gym_id, user_id, first_name, last_name, birthdate, emergency_contact_name, emergency_contact_phone, is_minor)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING id;
    `;
    const isMinor = role === 'parent'; // If registered by a parent, treat target entity base configuration accordingly
    const studentResult = await client.query(studentInsertQuery, [
      gym_id, 
      newUserId, 
      first_name, 
      last_name, 
      birthdate || null, 
      emergency_name || null, 
      emergency_phone || null,
      isMinor
    ]);
    const newStudentId = studentResult.rows[0].id;

    // 5. Create the branch registration mapping & generate a distinct check-in QR token string
    const qrCheckInToken = `CKIN_${crypto.randomBytes(16).toString('hex')}`;
    const branchRegQuery = `
      INSERT INTO public.branch_registrations (student_id, branch_id, qr_check_in_token, registration_status)
      VALUES ($1, $2, $3, 'active');
    `;
    await client.query(branchRegQuery, [newStudentId, branch_id, qrCheckInToken]);

    // Commit transaction
    await client.query('COMMIT');
    res.status(201).json({ success: true, message: "Member account pipeline established successfully." });

  } catch (err) {
    await client.query('ROLLBACK');
    console.error("Critical error inside transaction member registration map:", err);
    res.status(500).json({ error: "Failed to compile registration database entities." });
  } finally {
    client.release();
  }
});

module.exports = router;