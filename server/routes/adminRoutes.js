const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authenticate } = require('../middleware/auth');

router.get('/verifications', authenticate, adminController.getVerificationRequests);
router.put('/verifications/:id', authenticate, adminController.reviewVerificationRequest);

module.exports = router;
