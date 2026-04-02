
const userService = require('../services/userService');

exports.signup = async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = await userService.registerUser(username, password);

    if (!user) {
      return res.status(400).json({ message: 'Username and password are required' });
    }

    res.status(201).json({ message: "User created!" });
  } catch (error) {
    if (error.message === 'USER_EXISTS') {
      return res.status(409).json({ message: 'Username already exists' });
    }

    res.status(500).json({ message: 'Signup failed' });
  }
};

exports.login = async (req, res) => {
  const token = await userService.loginUser(req.body.username, req.body.password);

  if (token) {
    res.cookie('token', token, { httpOnly: true, sameSite: 'lax' });

    return res.json({
      message: 'Success',
      token
    });
  } else {
    res.status(401).json({ message: 'Invalid credentials' });
  }
};

exports.logout = (req, res) => {
  res.clearCookie('token');
  res.json({ message: 'Logged out successfully' });
};
