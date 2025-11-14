
const Difficulty = require('../models/difficulty.model');
const response = require('../utils/response');
const HTTP = require('../constant/httpStatus');
const messRespon = require('../constant/messRespon');
const Question = require('../models/question.model');

// Tạo câu hỏi mới
exports.save = async (req, res) => {
    try {
        const { _id, content, difficultyId, multiple, required, status, answers } = req.body;

        const difficulty = await Difficulty.findById(difficultyId);
        if (!difficulty) {
            return response.success(res, null, 'Độ khó không tồn tại', messRespon.WARTING_RESPONE);
        }
 
        if (_id) {
            // Cập nhật
            question = await Question.findByIdAndUpdate(
                _id,
                {  content, difficulty:difficultyId, multiple, required, status, answers},
                { new: true }
            );
            if (!question) return response.success(res, null, 'Không tìm thấy câu hỏi', messRespon.WARTING_RESPONE);
            return response.success(res, question, 'Cập nhật câu hỏi thành công');
        } else {
            const question = new Question({ content, difficulty:difficultyId, multiple, required, status, answers});
            await question.save();
            return response.success(res, question, 'Tạo câu hỏi thành công');
        }
    } catch (err) {
        return response.error(res, null, HTTP.INTERNAL_SERVER_ERROR, err.message);
    }
};

// Lấy danh sách câu hỏi kèm độ khó
exports.getAll = async (req, res) => {
    const page = parseInt(req.query.page) || 1;       // Trang hiện tại
    const limit = parseInt(req.query.limit) || 10;    // Số item mỗi trang
    const textSearch = req.query.textSearch || '';
    
    try {
        const skip = (page - 1) * limit;
        const filter = {
            $or: [
              { content: { $regex: textSearch, $options: 'i' } }
            ]
          };
        const [items, total] = await Promise.all([
            Question.find(filter).skip(skip).limit(limit).populate('difficulty'),
            Question.countDocuments(filter)
        ]);
        return response.paginate(res, items,total, page, limit, 'Danh sách câu hỏi');
    } catch (error) {
        console.error(error);
        return response.error(res, null, 500, 'Lỗi khi lấy danh sách câu hỏi');
    }
};

exports.delete = async (req, res) => {
    const { id } = req.params;
    try {
        const question = await Question.findByIdAndDelete(id);
        if (!question) return response.error(res, null, HTTP.NOT_FOUND, 'Không tìm thấy câu hỏi để xoá');
        return response.success(res, null, 'Xoá câu hỏi thành công');
    } catch (error) {
        console.error(error);
        return response.error(res, null, HTTP.INTERNAL_SERVER_ERROR, 'Lỗi khi xoá câu hỏi');
    }
};


