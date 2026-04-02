const test = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');

const { loadFresh, resetAppState } = require('./helpers/moduleHelper');

const JWT_SECRET = 'my_super_secret';

test.beforeEach(() => {
  resetAppState();
});

test('registerUser trims the username, hashes the password, and stores the user', async () => {
  const userService = loadFresh('practice-book-express/services/userService');
  const { users } = require('../practice-book-express/models');

  const user = await userService.registerUser('  alice  ', 'password123');

  assert.equal(user.username, 'alice');
  assert.equal(users.length, 1);
  assert.notEqual(user.password, 'password123');
  assert.ok(user.password.length > 20);
});

test('registerUser returns null when required fields are missing', async () => {
  const userService = loadFresh('practice-book-express/services/userService');

  await assert.doesNotReject(async () => {
    assert.equal(await userService.registerUser('', 'password123'), null);
    assert.equal(await userService.registerUser('alice', ''), null);
  });
});

test('registerUser throws when the username already exists', async () => {
  const userService = loadFresh('practice-book-express/services/userService');

  await userService.registerUser('alice', 'password123');

  await assert.rejects(
    () => userService.registerUser('alice', 'another-password'),
    /USER_EXISTS/
  );
});

test('loginUser returns a signed token for valid credentials', async () => {
  const userService = loadFresh('practice-book-express/services/userService');

  await userService.registerUser('alice', 'password123');
  const token = await userService.loginUser('  alice  ', 'password123');
  const decoded = jwt.verify(token, JWT_SECRET);

  assert.equal(decoded.username, 'alice');
  assert.equal(decoded.userId, 1);
});

test('loginUser returns null for invalid credentials', async () => {
  const userService = loadFresh('practice-book-express/services/userService');

  await userService.registerUser('alice', 'password123');

  assert.equal(await userService.loginUser('alice', 'wrong-password'), null);
  assert.equal(await userService.loginUser('missing-user', 'password123'), null);
});
