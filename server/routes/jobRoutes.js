const express = require('express');
const router = express.Router();
const jobController = require('../controllers/jobController');
const { authenticate, authorize } = require('../middleware/auth');

router.get('/', jobController.getJobs);
router.get('/me', authorize(['Work Giver', 'Admin']), jobController.getMyJobs);
router.get('/applicants/count', authorize(['Work Giver']), jobController.getWorkGiverApplicantCount);
router.get('/applicants/hired/count', authorize(['Work Giver']), jobController.getHiredCount);
router.get('/applicants', authorize(['Work Giver']), jobController.getApplicants);
router.post('/applications/:applicationId/hire', authorize(['Work Giver']), jobController.hireApplicant);
router.delete('/applications/:applicationId/hire', authorize(['Work Giver']), jobController.cancelHireApplicant);
router.get('/applications/count', authorize(['Worker']), jobController.getApplicationCount);
router.get('/applications/me', authorize(['Worker']), jobController.getAppliedJobIds);
router.get('/assignments/me', authorize(['Worker']), jobController.getWorkerAssignments);
router.get('/saved/ids', authorize(['Worker']), jobController.getSavedJobIds);
router.get('/saved/me', authorize(['Worker']), jobController.getSavedJobs);
router.post('/:id/save', authorize(['Worker']), jobController.saveJob);
router.delete('/:id/save', authorize(['Worker']), jobController.unsaveJob);
router.post('/', authorize(['Work Giver', 'Admin']), jobController.createJob);
router.put('/:id', authorize(['Work Giver', 'Admin']), jobController.updateJob);
router.delete('/:id', authorize(['Work Giver', 'Admin']), jobController.deleteJob);
router.post('/:id/apply', authorize(['Worker']), jobController.applyForJob);
router.delete('/:id/apply', authorize(['Worker']), jobController.cancelApplication);
router.delete('/:id/quit', authorize(['Worker']), jobController.quitJob);
router.put('/assignments/:assignmentId/complete', authorize(['Work Giver']), jobController.completeAssignment);
router.put('/assignments/:assignmentId/payment', authorize(['Worker']), jobController.confirmPayment);

module.exports = router;
