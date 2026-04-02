const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { users } = require('../models');

// CRITICAL FIX: This must match the SECRET in your authMiddleware exactly!
const JWT_SECRET = 'my_super_secret'; 

const registerUser = async (username, password) => {
    const normalizedUsername = username ? username.trim() : '';

    if (!normalizedUsername || !password) {
        return null;
    }

    const existingUser = users.find(u => u.username === normalizedUsername);
    if (existingUser) {
        throw new Error('USER_EXISTS');
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    
    const user = { 
        id: users.length + 1, 
        username: normalizedUsername, 
        password: hashedPassword 
    };
    
    users.push(user);
    console.log("New user registered:", username);
    return user;
};

const loginUser = async (username, password) => {
    const normalizedUsername = username ? username.trim() : '';
    const user = users.find(u => u.username === normalizedUsername);

    if (!user) {
        console.log("Login failed: User not found");
        return null;
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (isMatch) {
        // We include userId in the payload so the middleware can read it
        const token = jwt.sign(
            { userId: user.id, username: user.username }, 
            JWT_SECRET, 
            { expiresIn: '1h' } 
        );
        console.log("Token generated for:", username);
        return token;
    }

    console.log("Login failed: Password mismatch");
    return null; 
};

module.exports = {
    registerUser,
    loginUser
};

