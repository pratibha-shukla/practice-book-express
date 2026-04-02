


const bookService = require('../services/bookService');

exports.create = (req, res) => {
    const { title, author } = req.body;

    // 1. Validation: Ensure both fields exist
    if (!title || !author) {
        return res.status(400).json({ message: "Title and author are required" });
    }

    // 2. Safety Check: Ensure the user is actually authenticated
    // If authMiddleware fails or isn't used, req.user will be undefined
    if (!req.user || !req.user.userId) {
        return res.status(401).json({ message: "User not authenticated" });
    }

    // 3. Logic: Pass the sanitized data to the service
    const book = bookService.addBook(title, author, req.user.userId);
    
    // 4. Response: Return 201 Created
    res.status(201).json(book);
};

exports.list = (req, res) => {
    // Safety check for the list route as well
    if (!req.user || !req.user.userId) {
        return res.status(401).json({ message: "Unauthorized access" });
    }

    const library = bookService.getLibrary(req.user.userId);
    res.json(library);
};
