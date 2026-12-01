
/*jshint esversion: 8 */

const dotenv = require('dotenv');
dotenv.config();

const express = require('express');
const cors = require('cors');
const pinoLogger = require('./logger');

const connectToDatabase = require('./models/db');
const { loadData } = require('./util/import-mongo/index');

const app = express();
const port = 3060;

// Middleware
app.use(cors());
app.use(express.json());

// Connect to MongoDB
connectToDatabase()
    .then(() => {
        pinoLogger.info('Connected to DB');
    })
    .catch((e) => {
        console.error('Failed to connect to DB', e);
    });

// Import route files
const giftRoutes = require('./routes/giftRoutes');
const searchRoutes = require('./routes/searchRoutes');

// Logging
const pinoHttp = require('pino-http');
app.use(pinoHttp({ logger: pinoLogger }));

// Register routes
app.use('/api/gifts', giftRoutes);
app.use('/api/search', searchRoutes);

// Home route
app.get('/', (req, res) => {
    res.send('Inside the server');
});

// Global error handler
app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).send('Internal Server Error');
});

// Start server
app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});
