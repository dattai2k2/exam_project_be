const mongoose = require('mongoose');

const testResultSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId, // ID người dùng làm bài
    required: true
  },
  examId: {
    type: mongoose.Schema.Types.ObjectId, // ID bài thi
    required: true
  },
  exam: {
    type: String, // tên đề thi
    required: true
  },
  difficulty: {
    type: String, // tên độ khó
    required: true
  },
  
  answers: [
    {
      questionContent: String,    // Lưu nội dung câu hỏi (bản sao)
      multiple: Boolean,          // Có chọn nhiều hay không
      required: Boolean,          // Bắt buộc hay không
      selectedAnswers: [String],  // Lưu các đáp án người dùng chọn (lưu text hoặc thứ gì đó tùy bạn)
      answers: [                  // Lưu bản sao câu trả lời gốc (không có _id)
        {
          text: String,
          isCorrect: Boolean
        }
      ]
    }
  ],
  totalScore: Number,          // Tổng điểm (nếu cần)
  timeTaken: Number,           // Thời gian làm bài (s)
  createdAt: {
    type: Date,
    default: Date.now
  }
}, { collection: 'testResults' });

module.exports = mongoose.model('TestResult', testResultSchema);
