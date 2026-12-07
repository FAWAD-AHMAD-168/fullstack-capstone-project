
/* jshint esversion: 8, node: true */

const express = require('express');
const router = express.Router();
const connectToDatabase = require('../models/db');
const logger = require('../logger');

// Get all gifts
router.get('/', async (req, res, next) => {
    logger.info('/ called');

    try {
        const db = await connectToDatabase();
        const collection = db.collection('gifts');

        const gifts = await collection.find({}).toArray();

        return res.json(gifts);
    } catch (e) {
        console.error('Error fetching gifts:', e);
        return next(e);
    }
});

// Get a single gift by ID
router.get('/:id', async (req, res, next) => {
    try {
        const db = await connectToDatabase();
        const collection = db.collection('gifts');

        const id = req.params.id;

        const gift = await collection.findOne({
            id: id
        });

        if (!gift) {
            return res.status(404).send('Gift not found');
        }

        return res.json(gift);
    } catch (e) {
        return next(e);
    }
});

// Add a new gift
router.post('/', async (req, res, next) => {
    try {
        const db = await connectToDatabase();
        const collection = db.collection('gifts');

        const result = await collection.insertOne(req.body);

        const gift = await collection.findOne({
            _id: result.insertedId
        });

        return res.status(201).json(gift);
    } catch (e) {
        return next(e);
    }
});

// Export router
module.exports = router;
