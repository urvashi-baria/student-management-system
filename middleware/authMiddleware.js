// middleware/authMiddleware.js
const jwt = require('jsonwebtoken');

function verifyToken(req, res, next) {
    const tokenFromHeader = req.headers.authorization?.split(' ')[1];
    const tokenFromCookie = req.cookies?.token;
    const token = tokenFromHeader || tokenFromCookie;

    if (!token) {
        // For page routes, redirect to login. For API routes, send JSON 401.
        if (req.originalUrl.startsWith('/api/')) {
            return res.status(401).json({ success: false, message: 'No token provided' });
        }
        return res.redirect('/login');
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded; // { user_id, name, email, role }
        next();
    } catch (err) {
        if (req.originalUrl.startsWith('/api/')) {
            return res.status(401).json({ success: false, message: 'Invalid or expired token' });
        }
        return res.redirect('/login');
    }
}

module.exports = { verifyToken };
