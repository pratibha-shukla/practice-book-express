


const express = require('express');
const router = express.Router();
const bookController = require('../controllers/bookController'); // You will need to create this controller too!
const authMiddleware = require('../middleware/authMiddleware');

// Get all books (Protected by auth)
router.get('/', authMiddleware, bookController.list);

// Add a book (Protected by auth)
router.post('/', authMiddleware, bookController.create);

module.exports = router;
