const mongoose = require('mongoose');

const difficultySchema = new mongoose.Schema({
    level: {
        type: String,
        required: true,
        unique: true
    },
    status: {
        type: String,
        enum: ['active', 'inactive'],
        default: 'active'
    },
    description: String
}, { collection: 'difficulty' });

module.exports = mongoose.model('Difficulty', difficultySchema);
