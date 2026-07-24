const jwt = require('jsonwebtoken');
const { findUserById } = require('../data/store');

// ---------------------------------------------------------------------------
// protect — verify JWT and attach user to req
// ---------------------------------------------------------------------------
function protect(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Not authorized — no token provided' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = findUserById(decoded.id);

    if (!user) {
      return res.status(401).json({ message: 'Not authorized — user not found' });
    }

    // Attach user (without password) to the request
    req.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    };

    next();
  } catch (err) {
    return res.status(401).json({ message: 'Not authorized — invalid token' });
  }
}

// ---------------------------------------------------------------------------
// adminOnly — must be called after protect
// ---------------------------------------------------------------------------
function adminOnly(req, res, next) {
  if (req.user && req.user.role === 'admin') {
    return next();
  }
  return res.status(403).json({ message: 'Forbidden — admin access required' });
}

module.exports = { protect, adminOnly };
