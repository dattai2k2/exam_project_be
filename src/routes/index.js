const express = require('express');
const router = express.Router();
const authMiddleware = require('../middlewares/auth');
const role = require('../middlewares/role');

router.use('/users', require('./auth.routes'));
router.use('/exam',authMiddleware, role('admin'), require('./exam.routes'));
router.use('/difficulty',authMiddleware, role('admin'), require('./difficulty.routes'));
router.use('/question',authMiddleware, role('admin'), require('./question.routes'));
router.use('/testResult',authMiddleware, role('admin'), require('./testResult.routes'));

router.use('/client', require('./client.routes'));
module.exports = router;
