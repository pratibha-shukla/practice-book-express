const test = require('node:test');
const assert = require('node:assert/strict');

const { loadFresh, resetAppState } = require('./helpers/moduleHelper');
const { request } = require('./helpers/httpClient');

test.beforeEach(() => {
  resetAppState();
});

test('integration flow covers auth, protected routes, and user-specific book libraries', async (t) => {
  const app = loadFresh('practice-book-express/app');
  const server = app.listen(0);

  t.after(() => {
    server.close();
  });

  const signupAlice = await request(server, {
    method: 'POST',
    path: '/auth/signup',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'alice', password: 'password123' }),
  });
  assert.equal(signupAlice.status, 201);
  assert.equal(signupAlice.json.message, 'User created!');

  const duplicateAlice = await request(server, {
    method: 'POST',
    path: '/auth/signup',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'alice', password: 'password123' }),
  });
  assert.equal(duplicateAlice.status, 409);

  const loginAlice = await request(server, {
    method: 'POST',
    path: '/auth/login',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'alice', password: 'password123' }),
  });
  assert.equal(loginAlice.status, 200);
  assert.equal(loginAlice.json.message, 'Success');

  const aliceCookie = loginAlice.headers.get('set-cookie');
  assert.match(aliceCookie, /token=/);

  const unauthorizedCreate = await request(server, {
    method: 'POST',
    path: '/api/books',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'No Auth Book', author: 'Nobody' }),
  });
  assert.equal(unauthorizedCreate.status, 401);

  const aliceCreate = await request(server, {
    method: 'POST',
    path: '/api/books',
    headers: {
      'Content-Type': 'application/json',
      Cookie: aliceCookie,
    },
    body: JSON.stringify({ title: 'The Hobbit', author: 'J.R.R. Tolkien' }),
  });
  assert.equal(aliceCreate.status, 201);
  assert.equal(aliceCreate.json.ownerId, 1);

  const signupBob = await request(server, {
    method: 'POST',
    path: '/auth/signup',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'bob', password: 'password456' }),
  });
  assert.equal(signupBob.status, 201);

  const loginBob = await request(server, {
    method: 'POST',
    path: '/auth/login',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'bob', password: 'password456' }),
  });
  const bobToken = loginBob.json.token;

  const bobCreate = await request(server, {
    method: 'POST',
    path: '/api/books',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${bobToken}`,
    },
    body: JSON.stringify({ title: 'Dune', author: 'Frank Herbert' }),
  });
  assert.equal(bobCreate.status, 201);
  assert.equal(bobCreate.json.ownerId, 2);

  const aliceLibrary = await request(server, {
    method: 'GET',
    path: '/api/books',
    headers: {
      Cookie: aliceCookie,
    },
  });
  assert.equal(aliceLibrary.status, 200);
  assert.deepEqual(aliceLibrary.json, [
    {
      id: 1,
      title: 'The Hobbit',
      author: 'J.R.R. Tolkien',
      ownerId: 1,
    },
  ]);

  const bobLibrary = await request(server, {
    method: 'GET',
    path: '/api/books',
    headers: {
      Authorization: `Bearer ${bobToken}`,
    },
  });
  assert.equal(bobLibrary.status, 200);
  assert.deepEqual(bobLibrary.json, [
    {
      id: 2,
      title: 'Dune',
      author: 'Frank Herbert',
      ownerId: 2,
    },
  ]);
});
