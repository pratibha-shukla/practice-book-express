const path = require('path');

const projectRoot = path.resolve(__dirname, '..', '..');

function clearModule(modulePath) {
  const resolvedPath = require.resolve(path.resolve(projectRoot, modulePath));
  delete require.cache[resolvedPath];
}

function loadFresh(modulePath) {
  clearModule(modulePath);
  return require(path.resolve(projectRoot, modulePath));
}

function resetAppState() {
  [
    'practice-book-express/app',
    'practice-book-express/routes/authRoutes',
    'practice-book-express/routes/bookRoutes',
    'practice-book-express/controllers/authController',
    'practice-book-express/controllers/bookController',
    'practice-book-express/services/userService',
    'practice-book-express/services/bookService',
    'practice-book-express/middleware/authMiddleware',
    'practice-book-express/models/index',
  ].forEach(clearModule);

  const models = require(path.resolve(projectRoot, 'practice-book-express/models'));
  models.users.length = 0;
  models.books.length = 0;
  return models;
}

module.exports = {
  loadFresh,
  resetAppState,
};
