const express = require('express');
const router = express.Router();
const examController = require('../controllers/exam.controller');

router.post('/save', examController.save);
router.get('/', examController.getAll);
router.delete('/:id', examController.delete);
module.exports = router;
