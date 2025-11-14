const express = require('express');
const router = express.Router();
const clientController = require('../controllers/client.controller');
const authMiddleware = require('../middlewares/auth');
// lấy danh sách đề thi
router.get('/listdethi', clientController.paginate);
//lấy thông tin của bài thi 
router.get('/checklambai',authMiddleware, clientController.CheckLamBai);
router.get('/getcauhoi',authMiddleware, clientController.getRandomQuestionsByExam);
router.get('/getdethi',authMiddleware, clientController.getInforExam);

//gửi bài thi  
router.post('/guibaithi',authMiddleware, clientController.submitTest);
// lấy danh sách bài thi
router.get('/danhsachbaithi',authMiddleware, clientController.danhSachBaiThi);
// lấy thông tin bài thi
router.get('/getbaithi',authMiddleware, clientController.getBaiThi);

module.exports = router;
