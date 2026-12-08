const assert = require('assert');
const jwt = require('jsonwebtoken');
const cookieParser = require('cookie-parser');
const pool = require('../config/db');
const { register } = require('../controllers/authController');
const { requireRole, verifySocketToken, verifyToken } = require('../middleware/authMiddleware');
const { createCsrfToken, verifyCsrfToken } = require('../middleware/csrfMiddleware');

process.env.JWT_SECRET = 'auth-role-test-secret';

async function testRegistrationAlwaysCreatesTeacher() {
    const insertParameters = [];
    pool.query = async (sql, parameters) => {
        if (sql.startsWith('SELECT')) return [[], []];
        insertParameters.push(parameters);
        return [{ insertId: 7 }, []];
    };

    let responseBody;
    let authCookie;
    let authCookieOptions;
    const res = {
        cookie(name, value, options) {
            authCookie = { name, value };
            authCookieOptions = options;
            return this;
        },
        json(body) {
            responseBody = body;
            return this;
        },
    };

    await register({
        body: {
            name: 'Test Teacher',
            email: 'teacher@example.test',
            password: 'pass1234',
            role: 'admin',
        },
    }, res);

    assert.strictEqual(insertParameters[0][3], 'teacher');
    assert.strictEqual(responseBody.token, undefined);
    assert.strictEqual(authCookie.name, 'token');
    assert.strictEqual(jwt.verify(authCookie.value, process.env.JWT_SECRET).role, 'teacher');
    assert.strictEqual(authCookieOptions.httpOnly, true);
    assert.strictEqual(authCookieOptions.sameSite, 'lax');
}

function testOnlyAdminsPassAdminRoleCheck() {
    let teacherStatus;
    let teacherNextCalled = false;
    requireRole('admin')(
        { user: { role: 'teacher' } },
        {
            status(status) {
                teacherStatus = status;
                return this;
            },
            json() {
                return this;
            },
        },
        () => { teacherNextCalled = true; }
    );

    assert.strictEqual(teacherStatus, 403);
    assert.strictEqual(teacherNextCalled, false);

    let adminNextCalled = false;
    requireRole('admin')(
        { user: { role: 'admin' } },
        {},
        () => { adminNextCalled = true; }
    );
    assert.strictEqual(adminNextCalled, true);
}

function testSocketConnectionsRequireValidToken() {
    let missingTokenError;
    verifySocketToken({ request: { cookies: {} }, data: {} }, error => {
        missingTokenError = error;
    });
    assert(missingTokenError);

    let invalidTokenError;
    verifySocketToken({ request: { cookies: { token: 'invalid' } }, data: {} }, error => {
        invalidTokenError = error;
    });
    assert(invalidTokenError);

    const token = jwt.sign({ user_id: 7, role: 'teacher' }, process.env.JWT_SECRET);
    const request = { headers: { cookie: `token=${token}` } };
    let cookieError;
    cookieParser()(request, {}, error => { cookieError = error; });
    assert.ifError(cookieError);

    const socket = { request, data: {} };
    let accepted = false;
    verifySocketToken(socket, error => {
        assert.ifError(error);
        accepted = true;
    });
    assert(accepted);
    assert.strictEqual(socket.data.user.user_id, 7);
    assert.strictEqual(socket.data.user.role, 'teacher');
}

function testApiAuthenticationUsesCookieOnly() {
    const token = jwt.sign({ user_id: 7, role: 'teacher' }, process.env.JWT_SECRET);
    let bearerStatus;
    let bearerNextCalled = false;
    verifyToken(
        {
            headers: { authorization: `Bearer ${token}` },
            cookies: {},
            originalUrl: '/api/students',
        },
        {
            status(status) {
                bearerStatus = status;
                return this;
            },
            json() {
                return this;
            },
        },
        () => { bearerNextCalled = true; }
    );
    assert.strictEqual(bearerStatus, 401);
    assert.strictEqual(bearerNextCalled, false);

    const req = {
        headers: {},
        cookies: { token },
        originalUrl: '/api/students',
    };
    let cookieNextCalled = false;
    verifyToken(req, {}, () => { cookieNextCalled = true; });
    assert(cookieNextCalled);
    assert.strictEqual(req.user.user_id, 7);
}

function testCsrfTokensMustMatchAndBeSigned() {
    const token = createCsrfToken();
    let nextCalled = false;
    verifyCsrfToken(
        { cookies: { csrfToken: token }, get: () => token },
        {},
        () => { nextCalled = true; }
    );
    assert(nextCalled);

    let rejectedStatus;
    verifyCsrfToken(
        { cookies: { csrfToken: token }, get: () => 'forged-token' },
        {
            status(status) {
                rejectedStatus = status;
                return this;
            },
            json() {
                return this;
            },
        },
        () => { throw new Error('Mismatched CSRF token should be rejected'); }
    );
    assert.strictEqual(rejectedStatus, 403);
}

(async () => {
    try {
        await testRegistrationAlwaysCreatesTeacher();
        testOnlyAdminsPassAdminRoleCheck();
        testSocketConnectionsRequireValidToken();
        testApiAuthenticationUsesCookieOnly();
        testCsrfTokensMustMatchAndBeSigned();
        console.log('Auth, Socket.IO, and CSRF tests passed');
    } finally {
        pool.end();
    }
})().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
