const express = require('express');
const healthRoutes = require('./healthRoutes');
const requirementsRoutes = require('./requirementsRoutes');
const plansRoutes = require('./plansRoutes');
const agentRoutes = require('./agentRoutes');
const feedbackRoutes = require('./feedbackRoutes');
const jsonNakshasRoutes = require('./jsonNakshasRoutes');

const router = express.Router();

router.use('/health', healthRoutes);
router.use('/requirements', requirementsRoutes);
router.use('/plans', plansRoutes);
router.use('/agent', agentRoutes);
router.use('/feedback', feedbackRoutes);
router.use('/nakshas', jsonNakshasRoutes);

module.exports = router;
