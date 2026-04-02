const test = require('node:test');
const assert = require('node:assert/strict');

const { loadFresh, resetAppState } = require('./helpers/moduleHelper');

test.beforeEach(() => {
  resetAppState();
});

test('addBook stores the book with the authenticated owner id', () => {
  const bookService = loadFresh('practice-book-express/services/bookService');
  const { books } = require('../practice-book-express/models');

  const book = bookService.addBook('Clean Code', 'Robert C. Martin', 7);

  assert.deepEqual(book, {
    id: 1,
    title: 'Clean Code',
    author: 'Robert C. Martin',
    ownerId: 7,
  });
  assert.equal(books.length, 1);
});

test('getLibrary only returns books that belong to the requested user', () => {
  const bookService = loadFresh('practice-book-express/services/bookService');

  bookService.addBook('Book A', 'Author A', 1);
  bookService.addBook('Book B', 'Author B', 2);
  bookService.addBook('Book C', 'Author C', 1);

  assert.deepEqual(bookService.getLibrary(1), [
    { id: 1, title: 'Book A', author: 'Author A', ownerId: 1 },
    { id: 3, title: 'Book C', author: 'Author C', ownerId: 1 },
  ]);
});
