// middleware/authMiddleware.js
const jwt = require('jsonwebtoken');

function verifyToken(req, res, next) {
    const token = req.cookies?.token;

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

function requireRole(...roles) {
    return function (req, res, next) {
        if (req.user && roles.includes(req.user.role)) {
            return next();
        }

        return res.status(403).json({ success: false, message: 'Insufficient permissions' });
    };
}

function verifySocketToken(socket, next) {
    const token = socket.request.cookies?.token;
    if (!token) {
        return next(new Error('Unauthorized'));
    }

    try {
        socket.data.user = jwt.verify(token, process.env.JWT_SECRET);
        return next();
    } catch (err) {
        return next(new Error('Unauthorized'));
    }
}

module.exports = { verifyToken, requireRole, verifySocketToken };
