const express = require('express');
const router = express.Router();
const testResultController = require('../controllers/testResult.controller');

router.get('/', testResultController.danhSachBaiThi);
router.get('/getbaithi/:id', testResultController.getBaiThi);

module.exports = router;
