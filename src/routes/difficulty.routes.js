const express = require('express');
const router = express.Router();
const difficultyController = require('../controllers/difficulty.controller');

router.get('/', difficultyController.paginate);
router.get('/getAll', difficultyController.getAll);
router.post('/save', difficultyController.save);
router.delete('/:id', difficultyController.delete);

module.exports = router;
