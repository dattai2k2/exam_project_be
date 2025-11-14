const express = require('express');
const router = express.Router();
const questionController = require('../controllers/question.controller');

router.post('/save', questionController.save);
router.get('/', questionController.getAll);
router.delete('/:id', questionController.delete);
module.exports = router;
