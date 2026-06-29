const express = require('express');
const pool = require('../config/db');
const { authenticatejwt, authorize, requireApprovedGym } = require('../middleware/authVerify');

const router = express.Router();

// POST /api/branches
router.post('/branches', authenticatejwt, authorize(['owner']), requireApprovedGym, async (req, res) => {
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

// GET /api/branches/my-franchise
router.get('/branches/my-franchise', authenticatejwt, authorize(['owner', 'coach']), requireApprovedGym, async (req, res) => {
  try {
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

module.exports = router;
