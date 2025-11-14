const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
    content: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ['active', 'inactive'],
        default: 'active'
    },
    difficulty: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Difficulty',
        required: true
    },
    multiple: {
        type: Boolean,
        default: false // false = chỉ chọn 1 đáp án đúng
    },
    required: {
        type: Boolean,
        default: false
    },
    answers: [
        {
            text: String,
            isCorrect: Boolean,
            __id : mongoose.Schema.Types.ObjectId,
        }
    ],
    createdAt: {
        type: Date,
        default: Date.now
    }
}, { collection: 'question' });

module.exports = mongoose.model('Question', questionSchema);
