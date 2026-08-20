const mongoose = require('mongoose');

const ChatSessionSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.ObjectId,
        ref: 'User',
        required: true
    },
    messages: [
        {
            role: {
                type: String,
                enum: ['user', 'assistant'],
                required: true
            },
            text: {
                type: String,
                required: true
            },
            lang: {
                type: String,
                default: 'en'
            },
            createdAt: {
                type: Date,
                default: Date.now
            }
        }
    ],
    language: {
        type: String,
        default: 'en'
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('ChatSession', ChatSessionSchema);
