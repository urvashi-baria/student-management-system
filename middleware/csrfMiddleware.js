const crypto = require('crypto');

function getSignature(nonce) {
    return crypto
        .createHmac('sha256', process.env.JWT_SECRET)
        .update(`csrf:${nonce}`)
        .digest('hex');
}

function createCsrfToken() {
    const nonce = crypto.randomBytes(32).toString('hex');
    return `${nonce}.${getSignature(nonce)}`;
}

function isValidCsrfToken(token) {
    if (typeof token !== 'string') return false;
    const match = token.match(/^([a-f0-9]{64})\.([a-f0-9]{64})$/);
    if (!match) return false;

    const expected = getSignature(match[1]);
    return crypto.timingSafeEqual(Buffer.from(match[2]), Buffer.from(expected));
}

function csrfCookieOptions() {
    return {
        httpOnly: false,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
    };
}

function issueCsrfToken(req, res) {
    let token = req.cookies?.csrfToken;
    if (!isValidCsrfToken(token)) {
        token = createCsrfToken();
        res.cookie('csrfToken', token, csrfCookieOptions());
    }

    res.set('Cache-Control', 'no-store');
    res.json({ success: true, csrfToken: token });
}

function verifyCsrfToken(req, res, next) {
    const cookieToken = req.cookies?.csrfToken;
    const headerToken = req.get('x-csrf-token');

    if (!isValidCsrfToken(cookieToken) || !isValidCsrfToken(headerToken)) {
        return res.status(403).json({ success: false, message: 'Invalid CSRF token' });
    }

    const cookieBuffer = Buffer.from(cookieToken);
    const headerBuffer = Buffer.from(headerToken);
    if (cookieBuffer.length !== headerBuffer.length ||
        !crypto.timingSafeEqual(cookieBuffer, headerBuffer)) {
        return res.status(403).json({ success: false, message: 'Invalid CSRF token' });
    }

    return next();
}

module.exports = { createCsrfToken, csrfCookieOptions, issueCsrfToken, verifyCsrfToken };
