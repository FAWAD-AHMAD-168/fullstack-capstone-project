
/* jshint esversion: 8, node: true */

const express = require('express');
const bcryptjs = require('bcryptjs');
const jwt = require('jsonwebtoken');
const connectToDatabase = require('../models/db');
const router = express.Router();
const dotenv = require('dotenv');
const pino = require('pino');
const { body, validationResult } = require('express-validator');

// Initialize logger
const logger = pino();

// Load environment variables
dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET;

// Register API
router.post('/register', async (req, res) => {
    try {
        // Connect to MongoDB
        const db = await connectToDatabase();
        const collection = db.collection('users');

        const existingEmail = await collection.findOne({
            email: req.body.email
        });

        if (existingEmail) {
            logger.error('Email id already exists');
            return res.status(400).json({
                error: 'Email id already exists'
            });
        }

        // Hash user password
        const salt = await bcryptjs.genSalt(10);
        const hash = await bcryptjs.hash(req.body.password, salt);

        const email = req.body.email;

        const newUser = await collection.insertOne({
            email: email,
            firstName: req.body.firstName,
            lastName: req.body.lastName,
            password: hash,
            createdAt: new Date()
        });

        // Generate JWT payload
        const payload = {
            user: {
                id: newUser.insertedId
            }
        };

        const authtoken = jwt.sign(payload, JWT_SECRET);

        logger.info('User registered successfully');

        return res.json({
            authtoken: authtoken,
            email: email
        });

    } catch (e) {
        logger.error(e);
        return res.status(500).send('Internal server error');
    }
});

// Login API
router.post('/login', async (req, res) => {
    try {
        // Connect to MongoDB
        const db = await connectToDatabase();
        const collection = db.collection('users');

        const theUser = await collection.findOne({
            email: req.body.email
        });

        if (theUser) {
            // Compare passwords
            const result = await bcryptjs.compare(
                req.body.password,
                theUser.password
            );

            if (!result) {
                logger.error('Passwords do not match');
                return res.status(404).json({
                    error: 'Wrong password'
                });
            }

            // Generate JWT payload
            const payload = {
                user: {
                    id: theUser._id.toString()
                }
            };

            const userName = theUser.firstName;
            const userEmail = theUser.email;

            const authtoken = jwt.sign(payload, JWT_SECRET);

            logger.info('User logged in successfully');

            return res.status(200).json({
                authtoken: authtoken,
                userName: userName,
                userEmail: userEmail
            });

        } else {
            logger.error('User not found');
            return res.status(404).json({
                error: 'User not found'
            });
        }

    } catch (e) {
        logger.error(e);
        return res.status(500).json({
            error: 'Internal server error',
            details: e.message
        });
    }
});

// Update API
router.put(
    '/update',
    body('name')
        .trim()
        .notEmpty()
        .withMessage('Name is required'),

    async (req, res) => {

        // Validate input
        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            logger.error(
                'Validation errors in update request',
                errors.array()
            );

            return res.status(400).json({
                errors: errors.array()
            });
        }

        try {
            // Check email in request headers
            const email = req.headers.email;

            if (!email) {
                logger.error('Email not found in the request headers');

                return res.status(400).json({
                    error: 'Email not found in the request headers'
                });
            }

            // Connect to MongoDB
            const db = await connectToDatabase();
            const collection = db.collection('users');

            // Find existing user
            const existingUser = await collection.findOne({
                email: email
            });

            if (!existingUser) {
                logger.error('User not found');

                return res.status(404).json({
                    error: 'User not found'
                });
            }

            // Update user credentials
            const updatedUser = await collection.findOneAndUpdate(
                { email: email },
                {
                    $set: {
                        firstName: req.body.name,
                        updatedAt: new Date()
                    }
                },
                { returnDocument: 'after' }
            );

            // Handle MongoDB driver return formats
            const user = (
                updatedUser &&
                updatedUser.value !== undefined &&
                updatedUser.value !== null
            ) ? updatedUser.value : updatedUser;

            if (!user) {
                return res.status(404).json({
                    error: 'User not found'
                });
            }

            // Generate JWT authentication token
            const payload = {
                user: {
                    id: user._id.toString()
                }
            };

            const authtoken = jwt.sign(payload, JWT_SECRET);

            logger.info('User updated successfully');

            return res.json({
                authtoken: authtoken
            });

        } catch (error) {
            logger.error(error);
            return res.status(500).send('Internal Server Error');
        }
    }
);

// Export router
module.exports = router;
