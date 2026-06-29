const express = require('express');
const app = express();
const cors = require('cors');
require('dotenv').config();

const authRouter = require('./routes/auth');
const publicRouter = require('./routes/public');
const branchesRouter = require('./routes/branches');
const adminRouter = require('./routes/admin');



app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/api/attendance', require('./routes/attendance.js'));

// Mount routers
app.use('/api/auth', authRouter);
app.use('/api/public', publicRouter);
app.use('/api', branchesRouter);
app.use('/api/admin', adminRouter);
app.use('/api/auth', require('./routes/auth'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Marketplace Server core running securely on port ${PORT}`);
});

module.exports = app;
