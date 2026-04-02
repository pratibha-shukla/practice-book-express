const test = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');

const { loadFresh } = require('./helpers/moduleHelper');

const SECRET = 'my_super_secret';

function createResponseRecorder() {
  return {
    statusCode: 200,
    body: null,
    clearedCookie: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
    clearCookie(name) {
      this.clearedCookie = name;
      return this;
    },
  };
}

test('authMiddleware accepts a valid bearer token', () => {
  const authMiddleware = loadFresh('practice-book-express/middleware/authMiddleware');
  const token = jwt.sign({ userId: 9, username: 'alice' }, SECRET);
  const req = {
    cookies: {},
    get(name) {
      return name === 'Authorization' ? `Bearer ${token}` : '';
    },
  };
  const res = createResponseRecorder();
  let nextCalled = false;

  authMiddleware(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, true);
  assert.deepEqual(req.user.userId, 9);
  assert.equal(res.body, null);
});

test('authMiddleware rejects requests without a token', () => {
  const authMiddleware = loadFresh('practice-book-express/middleware/authMiddleware');
  const req = {
    cookies: {},
    get() {
      return '';
    },
  };
  const res = createResponseRecorder();

  authMiddleware(req, res, () => {});

  assert.equal(res.statusCode, 401);
  assert.match(res.body.message, /No token found/);
});

test('authMiddleware clears the cookie when the cookie token is invalid', () => {
  const authMiddleware = loadFresh('practice-book-express/middleware/authMiddleware');
  const req = {
    cookies: { token: 'invalid-token' },
    get() {
      return '';
    },
  };
  const res = createResponseRecorder();

  authMiddleware(req, res, () => {});

  assert.equal(res.statusCode, 401);
  assert.equal(res.clearedCookie, 'token');
  assert.equal(res.body.message, 'Session expired or invalid token');
});
