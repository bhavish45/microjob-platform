const express = require('express');
const router = express.Router();
const workerController = require('../controllers/workerController');
const { authenticate, authorize } = require('../middleware/auth');

router.get('/me', authorize(['Worker']), workerController.getProfile);
router.put('/me', authorize(['Worker']), workerController.updateProfile);

module.exports = router;
