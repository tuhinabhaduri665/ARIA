const jwt = require('jsonwebtoken');
const db = require('../db');

const authenticateToken = async (req, res, next) => {
  const token = req.headers['authorization']?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Access token required' });

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }

  try {
    const user = await db.findById(payload.id);
    // A password reset bumps tokenVersion, which signs out old sessions
    if (!user || (user.tokenVersion || 0) !== (payload.tv || 0)) {
      return res.status(401).json({ error: 'Session expired, please sign in again' });
    }
    req.user = payload;
    next();
  } catch (e) {
    console.error('Auth lookup error:', e);
    res.status(503).json({ error: 'Database unavailable, try again shortly' });
  }
};

module.exports = { authenticateToken };
