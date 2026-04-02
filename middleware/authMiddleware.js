
const jwt = require('jsonwebtoken');

const SECRET = 'my_super_secret'; 

module.exports = (req, res, next) => {
    const cookieToken = req.cookies ? req.cookies.token : null;
    const authHeader = req.get('Authorization') || '';
    const bearerToken = authHeader.startsWith('Bearer ')
        ? authHeader.slice('Bearer '.length).trim()
        : null;
    const token = cookieToken || bearerToken;

    if (!token) {
        return res.status(401).json({
            message: 'No token found. Please login with a cookie session or Bearer token.'
        });
    }

    try {
        const decoded = jwt.verify(token, SECRET);

        req.user = decoded;
        next();
    } catch (err) {
        if (cookieToken) {
            res.clearCookie('token');
        }

        return res.status(401).json({ message: 'Session expired or invalid token' });
    }
};
