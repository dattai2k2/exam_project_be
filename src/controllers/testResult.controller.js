const Difficulty = require('../models/difficulty.model');
const response = require('../utils/response');

const TestResult = require('../models/testResult.model');

exports.danhSachBaiThi = async (req, res) => {
  const page = parseInt(req.query.page) || 1;       // Trang hiện tại
  const limit = parseInt(req.query.limit) || 10;    // Số item mỗi trang
  const textSearch = req.query.textSearch || '';
  try {
    const skip = (page - 1) * limit;
    const filter = {
      $or: [
        { exam: { $regex: textSearch, $options: 'i' } }
      ]
    };

    const [items, total] = await Promise.all([
      TestResult.find(filter).skip(skip).limit(limit),
      TestResult.countDocuments(filter)
    ]);
    return response.paginate(res, items, total, page, limit, 'Danh sách bài thi');
  } catch (error) {
    console.error(error);
    return response.error(res, null, 500, 'Lỗi khi lấy danh sách bài thi');
  }
};


exports.getBaiThi = async (req, res) => {
  const id = req.query.id;

  try {
    const testResult = await TestResult.findById(id);
    if (!testResult) return response.success(res, null, 'Không tìm thấy bài thi', messRespon.NOTFOUND_RESPONE);
    return response.success(res, testResult, 'Lấy thông tin bài thi thành công', messRespon.SUCCESS_RESPONE);

  } catch (error) {
    console.error(error);
    return response.error(res, null, HTTP.INTERNAL_SERVER_ERROR, 'Lỗi hệ thống');
  }
};
