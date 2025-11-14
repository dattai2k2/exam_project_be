const User = require('../models/user.model');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const response = require('../utils/response');
const HTTP = require('../constant/httpStatus');
const messRespon = require('../constant/messRespon');

exports.register = async (req, res) => {
    try {
        const {fullname, username, password } = req.body;

        // Kiểm tra thiếu thông tin
        if (!fullname ||!username || !password) {
            return response.error(res, 'Thiếu thông tin', HTTP.BAD_REQUEST);
        }

        // Kiểm tra user tồn tại
        const existingUser = await User.findOne({ username });
        if (existingUser) {
            return response.success(res,null, 'User đã tồn tại!', messRespon.WARTING_RESPONE);
        }

        // Tạo user mới
        const newUser = new User({fullname, username, password, role: 'user'});
        await newUser.save();

        return response.success(res, null, 'User đăng ký thành công!');
    } catch (err) {
        return response.error(res, 'Lỗi hệ thống', HTTP.INTERNAL_SERVER_ERROR, err.message);
    }
};

exports.login = async (req, res) => {
    try {
        const { username, password } = req.body;

        // Kiểm tra dữ liệu đầu vào
        if (!username || !password) {
            return response.success(res,null, 'Thiếu username hoặc password',messRespon.WARTING_RESPONE);
        }

        // Tìm user trong DB
        const user = await User.findOne({ username });
        if (!user) {
            return response.success(res,null, 'Tài khoản không tồn tại',messRespon.WARTING_RESPONE);
        }

        // So sánh mật khẩu
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return response.success(res,null, 'Sai mật khẩu',messRespon.WARTING_RESPONE);
        }
        if (!user.role || user.role !== 'user') {
            return response.success(res,null, 'tài khoản không có quyền truy cập',messRespon.WARTING_RESPONE);
        }
        // Tạo JWT token
        const token = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );
        const userData = {
            _id: user._id,
            fullname: user.fullname,
            role: user.role
        };

        // Trả về token
        return response.success(res, {userInfo:userData, token: token }, 'Đăng nhập thành công');
    } catch (err) {
        return response.error(res, 'Đăng nhập thất bại', HTTP.INTERNAL_SERVER_ERROR, err.message);
    }
};
exports.loginAdmin = async (req, res) => {
    try {
        const { username, password } = req.body;

        // Kiểm tra dữ liệu đầu vào
        if (!username || !password) {
            return response.success(res,null, 'Thiếu username hoặc password',messRespon.WARTING_RESPONE);
        }

        // Tìm user trong DB
        const user = await User.findOne({ username });
        if (!user) {
            return response.success(res,null, 'Tài khoản không tồn tại',messRespon.WARTING_RESPONE);
        }

        // So sánh mật khẩu
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return response.success(res,null, 'Sai mật khẩu',messRespon.WARTING_RESPONE);
        }
        if (!user.role || user.role !== 'admin') {
            return response.success(res,null, 'tài khoản không có quyền truy cập',messRespon.WARTING_RESPONE);
        }

        // Tạo JWT token
        const token = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );
        const userData = {
            _id: user._id,
            fullname: user.fullname,
            role: user.role
        };

        // Trả về token
        return response.success(res, {userInfo:userData, token: token }, 'Đăng nhập thành công');
    } catch (err) {
        return response.error(res, 'Đăng nhập thất bại', HTTP.INTERNAL_SERVER_ERROR, err.message);
    }
};
exports.getAdminData = (req, res) => {
    res.json({ message: 'Welcome admin!' });
};

exports.getUserData = (req, res) => {
    res.json({ message: 'Welcome user!' });
};
