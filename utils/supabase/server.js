const express = require('express');
const { Pool } = require('pg');
const bcrypt = require('bcryptjs'); 
const jwt = require('jsonwebtoken');
require('dotenv').config();
const cors = require('cors');

const app = express();

app.use(cors({
  origin: 'http://localhost:5173', 
  credentials: true
}));

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  console.error('Missing DATABASE_URL in environment. Create a .env file with DATABASE_URL=postgresql://...');
  process.exit(1);
}

const pool = new Pool({
  connectionString: databaseUrl,
  ssl: {
    rejectUnauthorized: false,
  },
});

// =====================================================================
// MIDDLEWARES: TOKEN AUTHENTICATION & MULTI-ROLE SECURITY
// =====================================================================
const authenticatejwt = (req, res, next) => {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized: Missing or invalid authorization header.' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; 
    next();
  } catch (err) {
    console.error('JWT Authentication Error:', err);
    return res.status(401).json({ error: 'Unauthorized: Invalid or expired token.' });
  }
};

const authorize = (allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Forbidden: Insufficient permissions.' });
    }
    next();
  };
};

// Middleware to verify that an owner or coach belongs to an APPROVED gym brand
const requireApprovedGym = async (req, res, next) => {
  if (req.user.role !== 'owner' && req.user.role !== 'coach') {
    return next();
  }

  try {
    const gymQuery = `
      SELECT status FROM gyms 
      WHERE managed_by = $1
      OR id = (SELECT academy_id FROM users WHERE id = $1);
    `;
    const result = await pool.query(gymQuery, [req.user.user_id]);

    if (result.rows.length === 0) {
      return res.status(403).json({ error: 'Forbidden: No active gym brand profile linked to this account.' });
    }

    const gymStatus = result.rows[0].status;

    if (gymStatus === 'pending') {
      return res.status(403).json({ error: 'Access Restricted: Your gym application is still pending structural review.' });
    }

    if (gymStatus === 'denied') {
      return res.status(403).json({ error: 'Access Denied: Your gym brand access has been deactivated or denied.' });
    }

    next();
  } catch (err) {
    console.error('Gym verification failure:', err);
    return res.status(500).json({ error: 'Internal validation failure.' });
  }
};

// =====================================================================
// AUTHENTICATION PATHWAYS
// =====================================================================

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Missing email or password.' });
  }

  try {
    const userQuery = 'SELECT * FROM users WHERE email = $1;';
    const result = await pool.query(userQuery, [email.toLowerCase().trim()]);

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid email or password credentials.' });
    }

    const user = result.rows[0];

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password credentials.' });
    }

    let gymStatus = null;
    if (user.role === 'owner' || user.role === 'coach') {
      const gymCheck = await pool.query(`
        SELECT status FROM gyms 
        WHERE managed_by = $1
        OR id = (SELECT academy_id FROM users WHERE id = $1);
      `, [user.id]);
      
      if (gymCheck.rows.length > 0) {
        gymStatus = gymCheck.rows[0].status;
      }
    }

    const payload = {
      user_id: user.id,
      role: user.role, 
      first_name: user.first_name,
      last_name: user.last_name,
      email: user.email,
      gym_status: gymStatus 
    };
    
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '24h' });

    res.json({
      message: 'Login successful!',
      token,
      user: {
        id: user.id,
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name,
        role: user.role,
        academy_id: user.academy_id || null, 
        gym_status: gymStatus
      }
    });

  } catch (error) {
    console.error('Unified Login Endpoint Error:', error);
    res.status(500).json({ error: 'Internal server error during authentication routing.' });
  }
});

const registerGymHandler = async (req, res) => {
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
      INSERT INTO users (email, password_hash, first_name, last_name, role)
      VALUES ($1, $2, $3, $4, 'owner')
      RETURNING id;
    `;
    const userResult = await client.query(userQuery, [email.toLowerCase().trim(), passwordHash, ownerFirstName, ownerLastName]);
    const ownerId = userResult.rows[0].id;

    const gymQuery = `
      INSERT INTO gyms (name, managed_by, status) 
      VALUES ($1, $2, 'pending') 
      RETURNING id, name, status;
    `;
    const gymResult = await client.query(gymQuery, [gym_name, ownerId]);

    // Update owner record to link directly back to their primary academy profile node
    await client.query('UPDATE users SET academy_id = $1 WHERE id = $2;', [gymResult.rows[0].id, ownerId]);

    await client.query('COMMIT');

    res.status(201).json({
      message: 'Registration received! Profile submitted to website admin for structural review.',
      gym: gymResult.rows[0],
      owner_id: ownerId
    });

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Gym Registration Error:', error);
    if (error.code === '23505') return res.status(400).json({ error: 'Email address already registered.' });
    res.status(500).json({ error: 'Internal server error during workspace generation.' });
  } finally {
    client.release();
  }
};

app.post('/api/auth/register-gym', registerGymHandler);
app.post('/api/auth/gym-signup', registerGymHandler);

app.post('/api/auth/register-parent', async (req, res) => {
  const { email, password, first_name, last_name } = req.body;
  if (!email || !password || !first_name || !last_name) return res.status(400).json({ error: 'Missing registration details.' });

  try {
    const passwordHash = await bcrypt.hash(password, 10);
    const query = `
      INSERT INTO users (email, password_hash, first_name, last_name, role)
      VALUES ($1, $2, $3, $4, 'parent')
      RETURNING id, email, role;
    `;
    const result = await pool.query(query, [email.toLowerCase().trim(), passwordHash, first_name, last_name]);
    res.status(201).json({ message: 'Parent manager profile generated successfully.', user: result.rows[0] });
  } catch (err) {
    if (err.code === '23505') return res.status(400).json({ error: 'Email already exists.' });
    res.status(500).json({ error: 'Internal system failure.' });
  }
});

// =====================================================================
// WEBSITE OWNER (ADMIN ROUTE OVERRIDES & APPROVALS)
// =====================================================================

app.get('/api/admin/gyms/all', authenticatejwt, authorize(['admin']), async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT g.id, g.name, g.status, g.managed_by,
        u.email AS owner_email,
        u.first_name AS owner_first_name,
        u.last_name AS owner_last_name
      FROM gyms g
      JOIN users u ON u.id = g.managed_by
      ORDER BY g.created_at DESC;
    `);
    res.json({ gyms: result.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/admin/users/all', authenticatejwt, authorize(['admin']), async (req, res) => {
  try {
    const result = await pool.query(`SELECT id, email, first_name, last_name, role, created_at FROM users ORDER BY created_at DESC;`);
    res.json({ users: result.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/admin/gyms/update-status', authenticatejwt, authorize(['admin']), async (req, res) => {
  const identifier = req.body.userId || req.body.gymId; 
  const targetStatus = req.body.targetStatus || req.body.status;

  if (!identifier || !['approved', 'denied'].includes(targetStatus)) {
    return res.status(400).json({ error: 'Missing user/gym ID or invalid target status.' });
  }

  try {
    const updateQuery = `
      UPDATE gyms
      SET status = $1
      WHERE managed_by = $2 OR id = $2
      RETURNING *;
    `;
    const result = await pool.query(updateQuery, [targetStatus, identifier]);

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "No gym profile found matching the provided identifier." });
    }

    res.json({ success: true, message: `Gym status updated to ${targetStatus} successfully.`, gym: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// =====================================================================
// FRANCHISE EXPANSION & BRANCH MANAGEMENT
// =====================================================================

app.post('/api/branches', authenticatejwt, authorize(['owner']), requireApprovedGym, async (req, res) => {
  const { name, address, phone } = req.body;
  if (!name) return res.status(400).json({ error: 'Branch name designation is required.' });

  try {
    const gymLookup = await pool.query('SELECT id FROM gyms WHERE managed_by = $1;', [req.user.user_id]);
    if (gymLookup.rows.length === 0) return res.status(403).json({ error: 'No active authorized gym organization linked to your account.' });
    
    const gymId = gymLookup.rows[0].id;
    const query = `INSERT INTO branches (gym_id, name, address, phone) VALUES ($1, $2, $3, $4) RETURNING *;`;
    const result = await pool.query(query, [gymId, name, address, phone]);
    
    res.status(201).json({ message: 'Branch asset structured.', branch: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/branches/my-franchise', authenticatejwt, authorize(['owner', 'coach']), requireApprovedGym, async (req, res) => {
  try {
    // Dynamic structural role filter mapping fallback across multi-tenant bounds
    const query = `
      SELECT b.* FROM branches b 
      JOIN gyms g ON b.gym_id = g.id 
      WHERE g.managed_by = $1 
      OR g.id = (SELECT academy_id FROM users WHERE id = $1);
    `;
    const result = await pool.query(query, [req.user.user_id]);
    res.json({ branches: result.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// =====================================================================
// ADVANCED PROFILES & ROSTER MANAGEMENT
// =====================================================================

app.post('/api/students', authenticatejwt, authorize(['owner', 'coach', 'parent']), requireApprovedGym, async (req, res) => {
  const { first_name, last_name, birthdate, is_minor, primary_gym_id } = req.body;
  if (!first_name || !last_name) return res.status(400).json({ error: 'Core name profiles required.' });

  try {
    const managingUserId = req.user.user_id;
    const query = `
      INSERT INTO students (user_id, first_name, last_name, birthdate, is_minor, primary_gym_id)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *;
    `;
    const result = await pool.query(query, [managingUserId, first_name, last_name, birthdate, is_minor || false, primary_gym_id || null]);
    res.status(201).json({ message: 'Training entity profile structured successfully.', profile: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/branches/:branch_id/roster', authenticatejwt, authorize(['owner', 'coach']), requireApprovedGym, async (req, res) => {
  try {
    const query = `
      SELECT s.id AS student_id, s.first_name, s.last_name, s.birthdate, s.is_minor, s.current_rank,
             br.qr_check_in_token, br.payment_due, br.registration_status
      FROM branch_registrations br
      JOIN students s ON br.student_id = s.id
      WHERE br.branch_id = $1;
    `;
    const result = await pool.query(query, [req.params.branch_id]);
    res.json({ roster: result.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/parent/dependents', authenticatejwt, authorize(['parent']), async (req, res) => {
  try {
    const query = `SELECT * FROM students WHERE user_id = $1;`;
    const result = await pool.query(query, [req.user.user_id]);
    res.json({ dependents: result.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/students/:id', authenticatejwt, authorize(['owner', 'coach', 'parent']), requireApprovedGym, async (req, res) => {
  const { first_name, last_name, current_rank } = req.body;
  try {
    const query = `
      UPDATE students 
      SET first_name = COALESCE($1, first_name), 
          last_name = COALESCE($2, last_name), 
          current_rank = COALESCE($3, current_rank)
      WHERE id = $4 RETURNING *;
    `;
    const result = await pool.query(query, [first_name, last_name, current_rank, req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Target profile records unavailable.' });
    res.json({ message: 'Profile updated clean.', student: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/students/:id', authenticatejwt, authorize(['owner', 'parent']), requireApprovedGym, async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM students WHERE id = $1 RETURNING *;', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'No profile execution scope matched.' });
    res.json({ message: 'Entity wiped cleanly from roster mapping ledgers.', record: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// =====================================================================
// REGISTRATION MATRIX & MANUAL BALANCE INVOICING
// =====================================================================

app.post('/api/registrations/enroll', authenticatejwt, authorize(['owner', 'parent']), requireApprovedGym, async (req, res) => {
  const { student_id, branch_id, initial_due } = req.body;
  if (!student_id || !branch_id) return res.status(400).json({ error: 'Missing linkage targets.' });

  try {
    const generatedToken = `QR_${student_id.substring(0,5)}_${branch_id.substring(0,5)}_${Date.now()}`;
    const query = `
      INSERT INTO branch_registrations (student_id, branch_id, qr_check_in_token, payment_due)
      VALUES ($1, $2, $3, $4)
      RETURNING *;
    `;
    const result = await pool.query(query, [student_id, branch_id, generatedToken, initial_due || 0.00]);
    res.status(201).json({ message: 'Profile registration mapped with active QR checkpoint keys.', registration: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/registrations/:id/clear-dues', authenticatejwt, authorize(['owner']), requireApprovedGym, async (req, res) => {
  try {
    const query = `UPDATE branch_registrations SET payment_due = 0.00 WHERE id = $1 RETURNING *;`;
    const result = await pool.query(query, [req.params.id]);
    res.json({ message: 'Ledger invoice settled manually via physical payment confirmation.', ledger: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// =====================================================================
// ATTENDANCE ENGINE MODIFICATIONS
// =====================================================================

app.post('/api/attendance/check-in-qr', authenticatejwt, authorize(['owner', 'coach']), requireApprovedGym, async (req, res) => {
  const { qr_token, class_id } = req.body;
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // 1. Verify standard registration context
    const regLookup = await client.query("SELECT * FROM branch_registrations WHERE qr_check_in_token = $1 AND registration_status = 'active';", [qr_token]);
    if (regLookup.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Invalid or suspended check-in token context.' });
    }
    const registration = regLookup.rows[0];

    // 2. Locate and check valid active membership balances for this student
    const membershipCheck = await client.query(`
      SELECT id, remaining_sessions FROM student_memberships
      WHERE student_id = $1 AND status = 'active' AND end_date >= CURRENT_DATE
      ORDER BY end_date ASC LIMIT 1;
    `, [registration.student_id]);

    if (membershipCheck.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(403).json({ error: 'Access Denied: No active or unexpired membership packages found for this student.' });
    }

    const activeMembership = membershipCheck.rows[0];

    // 3. Deduct session count if it's a limited package tier
    if (activeMembership.remaining_sessions !== null) {
      if (activeMembership.remaining_sessions <= 0) {
        await client.query('ROLLBACK');
        return res.status(403).json({ error: 'Access Denied: Student has consumed all allotted package training sessions.' });
      }

      // Decrement the remaining balance count down
      await client.query('UPDATE student_memberships SET remaining_sessions = remaining_sessions - 1 WHERE id = $1;', [activeMembership.id]);
    }

    // 4. Log the attendance punch card record
    const attendanceQuery = `
      INSERT INTO attendance (student_id, class_id, branch_id, check_in_time, marked_by)
      VALUES ($1, $2, $3, NOW(), $4)
      RETURNING *;
    `;
    const result = await client.query(attendanceQuery, [registration.student_id, class_id, registration.branch_id, req.user.user_id]);

    await client.query('COMMIT');
    res.status(201).json({ 
      message: 'Check-in processed! Remaining session counts updated.', 
      logs: result.rows[0],
      sessions_left: activeMembership.remaining_sessions !== null ? activeMembership.remaining_sessions - 1 : 'Unlimited'
    });

  } catch (err) {
    await client.query('ROLLBACK');
    console.error('QR Execution Flow Interrupted:', err);
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

// =====================================================================
// PACKAGE CATALOGING & STUDENT MEMBERSHIP BALANCES (PHASE 1)
// =====================================================================

// 1. Create a Membership Package (Owner-Only Action)
app.post('/api/packages', authenticatejwt, authorize(['owner']), requireApprovedGym, async (req, res) => {
  const { name, description, price, duration_days, session_limit } = req.body;
  
  if (!name || !price || !duration_days) {
    return res.status(400).json({ error: 'Missing required package fields (name, price, duration_days).' });
  }

  try {
    // Isolate gym scope via authenticated owner tracking profile
    const gymLookup = await pool.query('SELECT id FROM gyms WHERE managed_by = $1;', [req.user.user_id]);
    if (gymLookup.rows.length === 0) {
      return res.status(403).json({ error: 'No active authorized gym organization linked to your account.' });
    }
    const gymId = gymLookup.rows[0].id;

    const query = `
      INSERT INTO packages (gym_id, name, description, price, duration_days, session_limit)
      VALUES ($1, $2, $3, $4, $5, $6) RETURNING *;
    `;
    const result = await pool.query(query, [gymId, name, description, price, duration_days, session_limit || null]);
    
    res.status(201).json({ message: 'Membership package cataloged successfully.', package: result.rows[0] });
  } catch (err) {
    console.error('Package Creation Error:', err);
    res.status(500).json({ error: err.message });
  }
});

// 2. Fetch Packages for the Logged-In Entity Context (Multi-Tenant Evaluation)
app.get('/api/packages', authenticatejwt, authorize(['owner', 'coach', 'parent']), requireApprovedGym, async (req, res) => {
  try {
    const query = `
      SELECT p.* FROM packages p
      JOIN gyms g ON p.gym_id = g.id
      WHERE g.managed_by = $1 
      OR g.id = (SELECT academy_id FROM users WHERE id = $1)
      OR g.id = (SELECT primary_gym_id FROM students WHERE user_id = $1 LIMIT 1);
    `;
    const result = await pool.query(query, [req.user.user_id]);
    res.json({ packages: result.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 3. Assign/Sell Package to Student Profile (Owner & Coach Action)
app.post('/api/memberships/assign', authenticatejwt, authorize(['owner', 'coach']), requireApprovedGym, async (req, res) => {
  const { student_id, package_id, start_date } = req.body;

  if (!student_id || !package_id) {
    return res.status(400).json({ error: 'Missing student or package linkage targets.' });
  }

  try {
    // Pull catalog configuration data to auto-calculate date ranges
    const pkgRes = await pool.query('SELECT duration_days, session_limit FROM packages WHERE id = $1;', [package_id]);
    if (pkgRes.rows.length === 0) return res.status(404).json({ error: 'Target package options unavailable.' });
    
    const { duration_days, session_limit } = pkgRes.rows[0];

    const startDateObj = start_date ? new Date(start_date) : new Date();
    const endDateObj = new Date(startDateObj);
    endDateObj.setDate(endDateObj.getDate() + duration_days);

    const query = `
      INSERT INTO student_memberships (student_id, package_id, start_date, end_date, remaining_sessions, status)
      VALUES ($1, $2, $3, $4, $5, 'active') RETURNING *;
    `;
    const result = await pool.query(query, [
      student_id, 
      package_id, 
      startDateObj.toISOString().split('T')[0], 
      endDateObj.toISOString().split('T')[0], 
      session_limit
    ]);

    res.status(201).json({ message: 'Membership balance ledger created.', membership: result.rows[0] });
  } catch (err) {
    console.error('Membership Assignment Error:', err);
    res.status(500).json({ error: err.message });
  }
});

// 4. Retrieve Active Balances for a Specific Student (Roster Details Context)
app.get('/api/students/:student_id/memberships', authenticatejwt, authorize(['owner', 'coach', 'parent']), requireApprovedGym, async (req, res) => {
  try {
    const query = `
      SELECT sm.id AS membership_id, sm.start_date, sm.end_date, sm.remaining_sessions, sm.status,
             p.name AS package_name, p.price, p.session_limit AS package_total_allotted
      FROM student_memberships sm
      JOIN packages p ON sm.package_id = p.id
      WHERE sm.student_id = $1
      ORDER BY sm.end_date DESC;
    `;
    const result = await pool.query(query, [req.params.student_id]);
    res.json({ memberships: result.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// =====================================================================
// SYSTEM UTILITIES & UTILS
// =====================================================================

app.get('/api/health', async (req, res) => {
  try {
    const dbResult = await pool.query('SELECT NOW()');
    res.json({ status: 'Platform marketplace engine optimized.', database_time: dbResult.rows[0].now });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database network mapping error.' });
  }
});

const cleanShutdown = async (signal) => {
  console.log(`\n${signal} intercepted. Severing client pools cleanly...`);
  try {
    await pool.end();
    console.log('PostgreSQL pools drained safely. Process terminating.');
    process.exit(0);
  } catch (err) {
    console.error('Error during shutdown operations:', err);
    process.exit(1);
  }
};
process.on('SIGINT', () => cleanShutdown('SIGINT'));
process.on('SIGTERM', () => cleanShutdown('SIGTERM'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Marketplace Server core running securely on port ${PORT}`);
});

// =====================================================================
// LOCALIZED PAYMENT ARCHITECTURE & RECEIPT LEDGERS (PHASE 2)
// =====================================================================

// 1. Submit Payment Proof (Parent / Student Action)
app.post('/api/payments/submit-proof', authenticatejwt, authorize(['parent', 'owner', 'coach']), async (req, res) => {
  const { student_id, membership_id, amount, payment_method, reference_number, proof_attachment_url } = req.body;

  if (!student_id || !amount || !payment_method || !reference_number) {
    return res.status(400).json({ error: 'Missing mandatory transaction ledger fields (student_id, amount, payment_method, reference_number).' });
  }

  try {
    // Look up the student's assigned gym node to anchor the transaction bounds correctly
    const studentCheck = await pool.query('SELECT primary_gym_id FROM students WHERE id = $1;', [student_id]);
    if (studentCheck.rows.length === 0) return res.status(404).json({ error: 'Target student profile configuration unmapped.' });
    
    const gymId = studentCheck.rows[0].primary_gym_id;

    const query = `
      INSERT INTO payment_transactions (gym_id, student_id, membership_id, amount, payment_method, reference_number, proof_attachment_url, status)
      VALUES ($1, $2, $3, $4, $5, $6, $7, 'pending')
      RETURNING *;
    `;
    const result = await pool.query(query, [
      gymId, 
      student_id, 
      membership_id || null, 
      amount, 
      payment_method.toLowerCase().trim(), 
      reference_number.toUpperCase().trim(), 
      proof_attachment_url || null
    ]);

    res.status(201).json({ message: 'Proof of payment uploaded and queued for academy verification review.', transaction: result.rows[0] });
  } catch (err) {
    console.error('Payment Submission Failure:', err);
    if (err.code === '23505') {
      return res.status(400).json({ error: 'This transaction reference number has already been claimed inside this academy system.' });
    }
    res.status(500).json({ error: err.message });
  }
});

// 2. Fetch Pending Payment Ledger Items for Auditing (Owner & Coach Action)
app.get('/api/payments/pending-audits', authenticatejwt, authorize(['owner', 'coach']), requireApprovedGym, async (req, res) => {
  try {
    const query = `
      SELECT pt.*, 
             s.first_name AS student_first, s.last_name AS student_last,
             p.name AS package_name
      FROM payment_transactions pt
      JOIN students s ON pt.student_id = s.id
      LEFT JOIN student_memberships sm ON pt.membership_id = sm.id
      LEFT JOIN packages p ON sm.package_id = p.id
      WHERE pt.status = 'pending'
        AND (pt.gym_id = (SELECT id FROM gyms WHERE managed_by = $1)
             OR pt.gym_id = (SELECT academy_id FROM users WHERE id = $1))
      ORDER BY pt.created_at ASC;
    `;
    const result = await pool.query(query, [req.user.user_id]);
    res.json({ pending_payments: result.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 3. Review & Update Payment Status (Verifies Transaction and Provisions Membership)
app.put('/api/payments/:id/verify', authenticatejwt, authorize(['owner', 'coach']), requireApprovedGym, async (req, res) => {
  const { action } = req.body; // Action can be 'approved' or 'rejected'
  const transactionId = req.params.id;

  if (!['approved', 'rejected'].includes(action)) {
    return res.status(400).json({ error: "Invalid review decision parameters. Provide 'approved' or 'rejected'." });
  }

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Fetch context of the payment transaction
    const txLookup = await client.query('SELECT * FROM payment_transactions WHERE id = $1;', [transactionId]);
    if (txLookup.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Target payment ledger item not found.' });
    }
    
    const transaction = txLookup.rows[0];
    if (transaction.status !== 'pending') {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Conflict: This payment transaction has already been audited and processed.' });
    }

    // Update the transaction status and record who audited it
    const updateTxQuery = `
      UPDATE payment_transactions 
      SET status = $1, verified_by = $2 
      WHERE id = $3 
      RETURNING *;
    `;
    const updatedTxResult = await client.query(updateTxQuery, [action, req.user.user_id, transactionId]);

    // If the payment is APPROVED and linked to a membership, activate it immediately
    if (action === 'approved' && transaction.membership_id) {
      const activateMembershipQuery = `
        UPDATE student_memberships
        SET status = 'active'
        WHERE id = $1;
      `;
      await client.query(activateMembershipQuery, [transaction.membership_id]);
    }

    await client.query('COMMIT');
    res.json({ 
      message: `Transaction audited successfully. Status set to ${action}.`, 
      transaction: updatedTxResult.rows[0] 
    });

  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Payment Verification Process Aborted:', err);
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

// 4. View Financial Payment History (For Individual Parent Portal / Personal Audit tracking)
app.get('/api/payments/my-history', authenticatejwt, authorize(['parent']), async (req, res) => {
  try {
    const query = `
      SELECT pt.*, s.first_name, s.last_name 
      FROM payment_transactions pt
      JOIN students s ON pt.student_id = s.id
      WHERE s.user_id = $1
      ORDER BY pt.created_at DESC;
    `;
    const result = await pool.query(query, [req.user.user_id]);
    res.json({ payment_history: result.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete a specific branch asset (Owner Only)
app.delete('/api/branches/:id', authenticatejwt, authorize(['owner']), requireApprovedGym, async (req, res) => {
  const branchId = req.params.id;

  try {
    // Look up the gym id belonging to the authenticated owner
    const gymLookup = await pool.query('SELECT id FROM gyms WHERE managed_by = $1;', [req.user.user_id]);
    if (gymLookup.rows.length === 0) {
      return res.status(403).json({ error: 'No active authorized gym organization linked to your account.' });
    }
    const gymId = gymLookup.rows[0].id;

    // Execute the deletion ensuring the target branch belongs strictly to this owner's gym
    const deleteResult = await pool.query('DELETE FROM branches WHERE id = $1 AND gym_id = $2 RETURNING *;', [branchId, gymId]);

    if (deleteResult.rowCount === 0) {
      return res.status(404).json({ error: 'Branch not found or you are not authorized to delete this asset.' });
    }

    res.json({ message: 'Branch and its localized operational parameters cleanly removed.', deleted_branch: deleteResult.rows[0] });
  } catch (err) {
    console.error('Branch Deletion Error:', err);
    res.status(500).json({ error: err.message });
  }
});

// Link sports categories to an Academy (Owner Only)
app.post('/api/gyms/my-sports', authenticatejwt, authorize(['owner']), requireApprovedGym, async (req, res) => {
  const { sport_ids } = req.body; // Expects an array of Sport UUIDs: ["uuid1", "uuid2"]
  
  if (!sport_ids || !Array.isArray(sport_ids)) {
    return res.status(400).json({ error: 'Invalid payload formatting. Provide an array of sport_ids.' });
  }

  const client = await pool.connect();
  try {
    const gymLookup = await client.query('SELECT id FROM gyms WHERE managed_by = $1;', [req.user.user_id]);
    if (gymLookup.rows.length === 0) return res.status(403).json({ error: 'No active gym found.' });
    const gymId = gymLookup.rows[0].id;

    await client.query('BEGIN');
    // Clear out existing selections to prevent duplicates
    await client.query('DELETE FROM gym_sports WHERE gym_id = $1;', [gymId]);

    // Insert new selected sports ties
    for (const sportId of sport_ids) {
      await client.query('INSERT INTO gym_sports (gym_id, sport_id) VALUES ($1, $2);', [gymId, sportId]);
    }

    await client.query('COMMIT');
    res.json({ success: true, message: 'Academy sports catalog offerings updated successfully.' });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

// =====================================================================
// PUBLIC GUEST ACCESS ROUTES (NO AUTH REQUIRED)
// =====================================================================

// 1. Fetch all available sports options for the public catalog page
app.get('/api/public/sports', async (req, res) => {
  try {
    const result = await pool.query('SELECT id, name, description FROM sports ORDER BY name ASC;');
    res.json({ sports: result.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 2. Public Announcements Feed Page (Blank Placeholder Endpoint as requested)
app.get('/api/public/announcements', async (req, res) => {
  try {
    // Retaining an empty array response structure for future frontend iterations
    res.json({ announcements: [] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// =====================================================================
// GLOBAL SPORTS CATALOG MANAGEMENT (SUPER ADMIN OVERRIDES)
// =====================================================================

// 1. ADD A NEW SPORT OPTION (Super Admin Only)
app.post('/api/admin/sports', authenticatejwt, authorize(['admin']), async (req, res) => {
  const { name, description } = req.body;

  if (!name) {
    return res.status(400).json({ error: 'Sport designation name parameters are required.' });
  }

  try {
    const query = `
      INSERT INTO sports (name, description) 
      VALUES ($1, $2) 
      RETURNING *;
    `;
    const result = await pool.query(query, [name.trim(), description || null]);
    
    res.status(201).json({ 
      message: 'New sporting discipline injected into the global matrix successfully.', 
      sport: result.rows[0] 
    });
  } catch (err) {
    console.error('Admin Sport Addition Error:', err);
    if (err.code === '23505') {
      return res.status(400).json({ error: 'Conflict: This sport profile option already exists in the catalog.' });
    }
    res.status(500).json({ error: err.message });
  }
});

// 2. REMOVE A SPORT OPTION (Super Admin Only)
app.delete('/api/admin/sports/:id', authenticatejwt, authorize(['admin']), async (req, res) => {
  const sportId = req.params.id;

  try {
    // Cascades automatically to gym_sports links due to database constraints
    const query = 'DELETE FROM sports WHERE id = $1 RETURNING *;';
    const result = await pool.query(query, [sportId]);

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Target sports catalog option unavailable or already removed.' });
    }

    res.json({ 
      message: 'Sporting discipline and all associated academy tags successfully unlinked and purged.', 
      deleted_sport: result.rows[0] 
    });
  } catch (err) {
    console.error('Admin Sport Deletion Error:', err);
    res.status(500).json({ error: err.message });
  }
});

// GET ALL GLOBAL SPORTS CATALOG ENTRIES (Admin Panel Query)
app.get('/api/admin/sports', authenticatejwt, authorize(['admin']), async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM sports ORDER BY name ASC;');
    res.json({ sports: result.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// REMOVE AN ENTRY BRANCH NODE (Owner Only)
app.delete('/api/branches/:id', authenticatejwt, authorize(['owner']), requireApprovedGym, async (req, res) => {
  const branchId = req.params.id;

  try {
    // Authenticate context boundaries: confirm branch links to the gym owned by this specific user account
    const checkQuery = `
      DELETE FROM branches 
      WHERE id = $1 
      AND gym_id = (SELECT id FROM gyms WHERE owner_id = $2)
      RETURNING *;
    `;
    const result = await pool.query(checkQuery, [branchId, req.user.id]);

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Target branch entry not found or permission mapping verification failed.' });
    }

    res.json({ 
      message: 'Branch location node removed successfully from infrastructure registers.',
      purged_branch: result.rows[0] 
    });
  } catch (err) {
    console.error('Branch Deletion Error:', err);
    res.status(500).json({ error: err.message });
  }
});

// =====================================================================
// UNPROTECTED PUBLIC GUEST PATHWAYS (NO AUTH REQUIRED)
// =====================================================================

// GET /api/public/sports
app.get('/api/public/sports', async (req, res) => {
  try {
    // Optional: If you have a sports table, you can query it: pool.query('SELECT * FROM sports');
    // Providing production-ready fallbacks:
    const publicSports = [
      { id: 1, name: "Brazilian Jiu-Jitsu", description: "Ground grappling, submissions, and self-defense systems for youth and adults.", schedule: "Mon/Wed/Fri - 6:00 PM" },
      { id: 2, name: "Muay Thai Kickboxing", description: "Striking arts using fists, elbows, knees, and shins under active athletic metrics.", schedule: "Tue/Thu - 7:00 PM" },
      { id: 3, name: "Wrestling & Takedowns", description: "Core kinetic wrestling controls, positional pinning setups, and structural stability.", schedule: "Sat - 10:00 AM" }
    ];
    res.json({ success: true, sports: publicSports });
  } catch (err) {
    res.status(500).json({ error: "Failed to pull public sports catalog maps." });
  }
});

// GET /api/public/announcements
app.get('/api/public/announcements', async (req, res) => {
  try {
    const publicAnnouncements = [
      { id: 1, title: "Upcoming In-House Scrimmage", content: "We are running a bracket layout check-in match next Saturday. Register your training profiles early!", date: "June 24, 2026" },
      { id: 2, title: "Holiday Operations Notice", content: "Morning classes are compressed for the upcoming regional holidays. Evening matrix windows remain open.", date: "July 4, 2026" }
    ];
    res.json({ success: true, announcements: publicAnnouncements });
  } catch (err) {
    res.status(500).json({ error: "Failed to pull system broadsheet nodes." });
  }
});

// GET /api/public/sports
app.get('/api/public/sports', async (req, res) => {
  try {
    // Providing an expanded public catalog containing structural icons and coach definitions
    const publicSports = [
      { 
        id: 1, 
        name: "Elite Basketball Training", 
        iconType: "basketball",
        description: "High-intensity technical ball-handling, tactical shooting setups, and full-court scrimmage matrices.", 
        schedule: "Mon/Wed/Fri - 4:00 PM",
        coaches: [
          { id: 101, first_name: "Marcus", last_name: "Reyes", bio: "Former varsity captain and specialist in backcourt positional metrics." },
          { id: 102, first_name: "Coach", last_name: "Coach Jojo", bio: "FIBA certified training supervisor with 12+ years elite development experience." }
        ]
      },
      { 
        id: 2, 
        name: "Brazilian Jiu-Jitsu", 
        iconType: "bjj",
        description: "Ground grappling, defensive framing, submission mechanics, and self-defense tracks for all skill levels.", 
        schedule: "Tue/Thu - 6:00 PM",
        coaches: [
          { id: 103, first_name: "Professor", last_name: "Alex", bio: "First-degree Black Belt under team lineage trackers." }
        ]
      },
      { 
        id: 3, 
        name: "Striking & Muay Thai", 
        iconType: "striking",
        description: "Core kinetic kickboxing frameworks using fists, elbows, knees, and structural stance stability systems.", 
        schedule: "Sat - 9:00 AM",
        coaches: [
          { id: 104, first_name: "Kru", last_name: "Ben", bio: "Spent 4 years actively competing across regional stadiums in Thailand." }
        ]
      }
    ];
    res.json({ success: true, sports: publicSports });
  } catch (err) {
    res.status(500).json({ error: "Failed to pull public sports catalog maps." });
  }
});