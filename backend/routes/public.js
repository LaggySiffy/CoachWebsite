const express = require('express');
const router = express.Router();
const pool = require('../config/db'); // Adjust this relative path based on your folder setup

// GET /api/public/sports
// Optional Query Param: ?gym_id=UUID
router.get('/sports', async (req, res) => {
  const { gym_id } = req.query;

  try {
    let queryText = `
      SELECT 
        s.id, 
        s.name, 
        s.description, 
        s.icon_type,
        -- Aggregate unique coaches handling classes for this sport
        COALESCE(
          (
            SELECT json_agg(DISTINCT jsonb_build_object(
              'id', u.id, 
              'first_name', u.first_name, 
              'last_name', u.last_name,
              'bio', 'Academy Training Instructor'
            ))
            FROM public.classes c
            JOIN public.users u ON c.coach_id = u.id
            WHERE c.sport_id = s.id
          ), '[]'::json
        ) as coaches,
        -- Generate a clean, unified schedule text from actual class records
        COALESCE(
          (
            SELECT string_agg(DISTINCT concat(
              CASE c.day_of_week 
                WHEN 1 THEN 'Mon' WHEN 2 THEN 'Tue' WHEN 3 THEN 'Wed' 
                WHEN 4 THEN 'Thu' WHEN 5 THEN 'Fri' WHEN 6 THEN 'Sat' WHEN 7 THEN 'Sun' 
              END, ' ', 
              to_char(c.start_time, 'HH:12:MI AM'), '-', to_char(c.end_time, 'HH:12:MI AM')
            ), ' / ')
            FROM public.classes c
            WHERE c.sport_id = s.id
          ), 'Schedule pending configuration'
        ) as schedule
      FROM public.sports s
    `;

    const queryParams = [];
    
    // If a specific gym filter is provided, only fetch sports mapped via gym_sports table
    if (gym_id) {
      queryText += ` JOIN public.gym_sports gs ON s.id = gs.sport_id WHERE gs.gym_id = $1`;
      queryParams.push(gym_id);
    }

    const result = await pool.query(queryText, queryParams);
    res.json({ success: true, sports: result.rows });
  } catch (err) {
    console.error("Error pulling public sports from live schema:", err);
    res.status(500).json({ error: "Failed to pull public sports catalog maps." });
  }
});

// GET /api/public/announcements
// Optional Query Param: ?gym_id=UUID
router.get('/announcements', async (req, res) => {
  const { gym_id } = req.query;

  try {
    let queryText = `
      SELECT id, title, content, 
             to_char(created_at, 'Mon DD, YYYY') as date 
      FROM public.announcements
    `;
    const queryParams = [];

    if (gym_id) {
      queryText += ` WHERE gym_id = $1`;
      queryParams.push(gym_id);
    }
    
    queryText += ` ORDER BY created_at DESC LIMIT 5`;

    const result = await pool.query(queryText, queryParams);
    res.json({ success: true, announcements: result.rows });
  } catch (err) {
    console.error("Error executing system broadsheet queries:", err);
    res.status(500).json({ error: "Failed to pull system broadsheet nodes." });
  }
});

module.exports = router;