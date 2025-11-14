const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const auth = require('../middlewares/auth');
const role = require('../middlewares/role');

router.post('/register', userController.register);
router.post('/login', userController.login);
router.post('/loginAdmin', userController.loginAdmin);

module.exports = router;
