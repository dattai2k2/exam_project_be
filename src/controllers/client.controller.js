const Exam = require('../models/exam.model');
const response = require('../utils/response');
const HTTP = require('../constant/httpStatus');
const messRespon = require('../constant/messRespon');
const Question = require('../models/question.model');
const TestResult = require('../models/testResult.model');

// Lấy danh sách đề thi kèm độ khó
exports.paginate = async (req, res) => {
  const page = parseInt(req.query.page) || 1;       // Trang hiện tại
  const limit = parseInt(req.query.limit) || 10;    // Số item mỗi trang
  const textSearch = req.query.textSearch || '';

  try {
    const skip = (page - 1) * limit;
    const filter = {
      $or: [
        { title: { $regex: textSearch, $options: 'i' } },
        { status: { $regex: "active", $options: 'i' } },
      ]
    };
    const [items, total] = await Promise.all([
      Exam.find(filter).skip(skip).limit(limit).populate('difficulty'),
      Exam.countDocuments(filter)
    ]);
    return response.paginate(res, items, total, page, limit, 'Danh sách đề thi');
  } catch (error) {
    console.error(error);
    return response.error(res, null, 500, 'Lỗi khi lấy danh sách đề thi');
  }
};
exports.CheckLamBai = async (req, res) => {
  const examId = req.query.id;
  const userId = req.user.id;

  try {
    const exam = await Exam.findById(examId);
    if (!exam) return response.success(res, null, 'Không tìm thấy đề thi', messRespon.NOTFOUND_RESPONE);

    // Kiểm tra người dùng có làm bài thi này chưa
    const result = await TestResult.findOne({ userId, examId });
    if (result) {
      return response.success(res, null, "Bạn đã làm bài thi này rồi", messRespon.WARTING_RESPONE);
    }
    return response.success(res, true, "Chưa làm");
  } catch (error) {
    console.error(error);
    return response.error(res, null, HTTP.INTERNAL_SERVER_ERROR, 'Lỗi hệ thống');
  }
};
exports.getRandomQuestionsByExam = async (req, res) => {
  const examId = req.query.id;
  const userId = req.user.id

  try {
    const exam = await Exam.findById(examId);
    if (!exam) return response.success(res, null, 'Không tìm thấy đề thi', messRespon.NOTFOUND_RESPONE);

    // Kiểm tra người dùng có làm bài thi này chưa
    const result = await TestResult.findOne({ userId, examId });
    if (result) {
      return response.success(res, null, "Bạn đã làm bài thi này rồi", messRespon.WARTING_RESPONE);
    }
    // Lấy ngẫu nhiên theo độ khó
    const totalQuestions = await Question.countDocuments({ difficulty: exam.difficulty }, { status: { $regex: "active", $options: 'i' } });

    const sampleSize = Math.min(exam.questionCount, totalQuestions);

    const questions = await Question.aggregate([
      { $match: { difficulty: exam.difficulty } },
      { $sample: { size: sampleSize } }
    ]);

    return response.success(res, questions, 'Lấy danh sách câu hỏi thành công', messRespon.SUCCESS_RESPONE);

  } catch (error) {
    console.error(error);
    return response.error(res, null, HTTP.INTERNAL_SERVER_ERROR, 'Lỗi hệ thống');
  }
};

exports.getInforExam = async (req, res) => {
  const examId = req.query.id;

  try {
    const exam = await Exam.findById(examId).populate('difficulty');
    if (!exam) return response.success(res, null, 'Không tìm thấy đề thi', messRespon.NOTFOUND_RESPONE);
    return response.success(res, exam, 'Lấy danh sách câu hỏi thành công', messRespon.SUCCESS_RESPONE);

  } catch (error) {
    console.error(error);
    return response.error(res, null, HTTP.INTERNAL_SERVER_ERROR, 'Lỗi hệ thống');
  }
};

exports.submitTest = async (req, res) => {
  try {
    const { userId, examId, answers, timeTaken } = req.body;

    // kiểm tra có đề thi không
    const exam = await Exam.findById(examId).populate('difficulty');
    if (!exam) return response.success(res, null, "Exam not found", messRespon.WARTING_RESPONE);

    // Kiểm tra người dùng có làm bài thi này chưa
    const result = await TestResult.findOne({ userId, examId });
    if (result) {
      return response.success(res, null, "Bạn đã làm bài thi này rồi", messRespon.WARTING_RESPONE);
    }
    // Lấy các câu hỏi gốc từ DB
    const questionIds = answers.map(a => a._id);

    const questionDocs = await Question.find({ _id: { $in: questionIds } });

    let totalScore = 0;
    const answerSnapshots = [];

    for (const q of questionDocs) {
      const userAnswer = answers.find(a => a._id === q._id.toString());
      const selected = userAnswer?.selectedAnswers || [];

      const correctAnswers = q.answers.filter(a => a.isCorrect).map(a => a.text);

      const isCorrect =
        correctAnswers.length === selected.length &&
        correctAnswers.every(ans => selected.includes(ans));

      if (isCorrect) totalScore += 1;

      // Tạo bản sao dữ liệu để lưu
      answerSnapshots.push({
        questionContent: q.content,
        multiple: q.multiple,
        required: q.required,
        selectedAnswers: selected, // bạn có thể map sang text nếu muốn
        answers: q.answers.map(a => ({
          text: a.text,
          isCorrect: a.isCorrect
        }))
      });
    }

    const testResult = new TestResult({
      userId,
      examId,
      exam: exam.title,
      difficulty: exam.difficulty.level,
      answers: answerSnapshots,
      totalScore,
      timeTaken
    });

    await testResult.save();

    response.success(res,
      {
        testResult,
        score: totalScore,
        totalQuestions: questionDocs.length
      }, 'Kết quả đã được lưu thành công');
  } catch (error) {
    console.error('Lỗi submit:', error);
    res.status(500).json({ message: 'Lỗi khi lưu kết quả' });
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

exports.danhSachBaiThi = async (req, res) => {
  const page = parseInt(req.query.page) || 1;       // Trang hiện tại
  const limit = parseInt(req.query.limit) || 10;    // Số item mỗi trang
  const textSearch = req.query.textSearch || '';
  const userId = req.user.id;
  try {
    const skip = (page - 1) * limit;
    const filter = {
      $and: [
        { userId: userId },
      ],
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