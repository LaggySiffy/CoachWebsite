const jwt = require('jsonwebtoken');
const pool = require('../config/db');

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

module.exports = {
  authenticatejwt,
  authorize,
  requireApprovedGym,
};
