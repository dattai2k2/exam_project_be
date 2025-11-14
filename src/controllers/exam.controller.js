const Exam = require('../models/exam.model');
const Difficulty = require('../models/difficulty.model');
const response = require('../utils/response');
const HTTP = require('../constant/httpStatus');
const messRespon = require('../constant/messRespon');

// Tạo đề thi mới
exports.save = async (req, res) => {
    try {
        const { _id, title, difficultyId, questionCount, duration, status } = req.body;

        const difficulty = await Difficulty.findById(difficultyId);
        if (!difficulty) {
            return response.success(res, null, 'Độ khó không tồn tại', messRespon.NOTFOUND_RESPONE);
        }

        if (_id) {
            // Cập nhật
            exam = await Exam.findByIdAndUpdate(
                _id,
                { title, difficulty:difficultyId, questionCount, duration ,status},
                { new: true }
            );
            if (!exam) return response.success(res, null, 'Không tìm thấy đề thi', messRespon.NOTFOUND_RESPONE);
            return response.success(res, exam, 'Cập nhật đề thi thành công');
        } else {
            const exists = await Exam.findOne({ title, difficulty: difficultyId });
            if (exists) return response.error(res, null, 'Đề thi đã tồn tại cùng độ khó', messRespon.DUPLICATE_RESPONE);

            const exam = new Exam({title, difficulty: difficultyId, questionCount, duration,status });
            await exam.save();
            return response.success(res, exam, 'Tạo đề thi thành công');
        }
    } catch (err) {
        return response.error(res, null, HTTP.INTERNAL_SERVER_ERROR, err.message);
    }
};

// Lấy danh sách đề thi kèm độ khó
exports.getAll = async (req, res) => {
    const page = parseInt(req.query.page) || 1;       // Trang hiện tại
    const limit = parseInt(req.query.limit) || 10;    // Số item mỗi trang
    const textSearch = req.query.textSearch || '';
    
    try {
        const skip = (page - 1) * limit;
        const filter = {
            $or: [
              { title: { $regex: textSearch, $options: 'i' } }
            ]
          };
        const [items, total] = await Promise.all([
            Exam.find(filter).skip(skip).limit(limit).populate('difficulty'),
            Exam.countDocuments(filter)
        ]);
        return response.paginate(res, items,total, page, limit, 'Danh sách đề thi');
    } catch (error) {
        console.error(error);
        return response.error(res, null, 500, 'Lỗi khi lấy danh sách đề thi');
    }
};

exports.delete = async (req, res) => {
    const { id } = req.params;
    try {
        const exam = await Exam.findByIdAndDelete(id);
        if (!exam) return response.error(res, null, HTTP.NOT_FOUND, 'Không tìm thấy đề thi để xoá');
        return response.success(res, null, 'Xoá đề thi thành công');
    } catch (error) {
        console.error(error);
        return response.error(res, null, HTTP.INTERNAL_SERVER_ERROR, 'Lỗi khi xoá đề thi');
    }
};

