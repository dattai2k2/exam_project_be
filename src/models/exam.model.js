const mongoose = require('mongoose');

const examSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    difficulty: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Difficulty',
        required: true
    },
    questionCount: {
        type: Number,
        required: true
    },
    duration: {
        type: Number, 
        required: true
    },
    status: {
        type: String,
        enum: ['active', 'inactive'],
        default: 'active'
    },
    // attemptLimit: {
    //     type: Number,
    //     default: 1 // 
    // },
    createdAt: {
        type: Date,
        default: Date.now
    }
}, { collection: 'exam' });

module.exports = mongoose.model('Exam', examSchema);
