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
    'app',
    'routes/authRoutes',
    'routes/bookRoutes',
    'controllers/authController',
    'controllers/bookController',
    'services/userService',
    'services/bookService',
    'middleware/authMiddleware',
    'models/index',
  ].forEach(clearModule);

  const models = require(path.resolve(projectRoot, 'models'));
  models.users.length = 0;
  models.books.length = 0;
  return models;
}

module.exports = {
  loadFresh,
  resetAppState,
};
