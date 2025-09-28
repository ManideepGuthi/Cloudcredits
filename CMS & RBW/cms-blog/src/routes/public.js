const express = require('express');
const router = express.Router();
const controller = require('../controllers/publicController');

router.get('/', controller.getHome);
router.get('/blog/:id', controller.getBlog);

module.exports = router;


