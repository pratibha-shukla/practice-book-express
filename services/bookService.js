const { books } = require('../models');

exports.addBook = (title, author, userId) => {
    const newBook = { id: books.length + 1, title, author, ownerId: userId };
    books.push(newBook);
    return newBook;
};

exports.getLibrary = (userId) => {
    // Only return books belonging to this user
    return books.filter(b => b.ownerId === userId);
};
