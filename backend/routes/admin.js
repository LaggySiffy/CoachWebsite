const express = require('express');
const pool = require('../config/db');
const { authenticatejwt, authorize } = require('../middleware/authVerify');

const router = express.Router();

// GET /api/admin/gyms/all
router.get('/gyms/all', authenticatejwt, authorize(['admin']), async (req, res) => {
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

// PUT /api/admin/gyms/update-status
router.put('/gyms/update-status', authenticatejwt, authorize(['admin']), async (req, res) => {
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

module.exports = router;
