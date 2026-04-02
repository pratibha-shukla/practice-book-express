const express = require('express');
const cookieParser = require('cookie-parser');
const path = require('path');
const swaggerUi = require('swagger-ui-express');
const app = express();
const authRoutes = require('./routes/authRoutes');
const bookRoutes = require('./routes/bookRoutes');
const swaggerSpec = require('./docs/swagger');

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());

const publicDir = path.join(__dirname, 'public');

app.use(express.static(publicDir));
app.use('/api-docs', swaggerUi.serve);
app.get('/api-docs', swaggerUi.setup(swaggerSpec));
app.get('/api-docs/', swaggerUi.setup(swaggerSpec));
app.use('/auth', authRoutes);
app.use('/api/books', bookRoutes);

app.get('/', (req, res) => {
    res.sendFile(path.join(publicDir, 'index.html'));
});

app.use((req, res) => {
    res.status(404).json({ message: 'Route not found. Check your URL!' });
});

module.exports = app;
