const Difficulty = require('../models/difficulty.model');
const response = require('../utils/response');
const HTTP = require('../constant/httpStatus');
const messRespon = require("../constant/messRespon");
const Exam = require('../models/exam.model');

exports.paginate = async (req, res) => {
    const page = parseInt(req.query.page) || 1;       // Trang hiện tại
    const limit = parseInt(req.query.limit) || 10;    // Số item mỗi trang
    const textSearch = req.query.textSearch || '';

    try {
        const skip = (page - 1) * limit;
        const filter = {
            $or: [
                { level: { $regex: textSearch, $options: 'i' } },
                { description: { $regex: textSearch, $options: 'i' } }
            ]
        };
        const [items, total] = await Promise.all([
            Difficulty.find(filter).skip(skip).limit(limit),
            Difficulty.countDocuments(filter)
        ]);
        return response.paginate(res, items, total, page, limit, 'Danh sách độ khó');
    } catch (error) {
        console.error(error);
        return response.error(res, null, 500, 'Lỗi khi lấy danh sách độ khó');
    }
};
exports.getAll = async (req, res) => {
    try {
        const filter = { status: { $regex: "active", $options: 'i' } };

        const items = await Difficulty.find(filter);

        return response.success(res, items, 'Danh sách độ khó');
    } catch (error) {
        console.error(error);
        return response.error(res, null, 500, 'Lỗi khi lấy danh sách độ khó');
    }
};
// Tạo mới hoặc cập nhật
exports.save = async (req, res) => {
    const { _id, level, status, description } = req.body;
    try {
        let difficulty;

        if (_id) {
            // Cập nhật
            difficulty = await Difficulty.findByIdAndUpdate(
                _id,
                { level, status, description },
                { new: true }
            );
            if (!difficulty) return response.error(res, null, HTTP.BAD_REQUEST, 'Không tìm thấy độ khó');
            return response.success(res, difficulty, 'Cập nhật độ khó thành công');
        } else {
            // Tạo mới
            const exists = await Difficulty.findOne({ level });
            if (exists) return response.error(res, null, HTTP.CONFLICT, 'Độ khó đã tồn tại');
            difficulty = new Difficulty({ level, status, description });
            await difficulty.save();
            return response.success(res, difficulty, 'Tạo độ khó thành công');
        }

    } catch (error) {
        console.error(error);
        return response.error(res, null, HTTP.INTERNAL_SERVER_ERROR, 'Lỗi hệ thống');
    }
};

// Xoá độ khó
exports.delete = async (req, res) => {
    const { id } = req.params;
    const examUsingDifficulty = await Exam.findOne({ difficulty: id });

    if (examUsingDifficulty) {
        return response.success(res, null, 'Không thể xóa độ khó này vì đang được sử dụng trong đề thi.',messRespon.WARTING_RESPONE);
    }
    try {
        const difficulty = await Difficulty.findByIdAndDelete(id);
        if (!difficulty) return response.error(res, null, HTTP.NOT_FOUND, 'Không tìm thấy độ khó để xoá');
        return response.success(res, null, 'Xoá độ khó thành công');
    } catch (error) {
        console.error(error);
        return response.error(res, null, HTTP.INTERNAL_SERVER_ERROR, 'Lỗi khi xoá độ khó');
    }
};
