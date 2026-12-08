const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema(
    {
        sender: {
            type: String,
            required: true,
            trim: true,
            default: 'User'
        },
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            default: null
        },
        role: {
            type: String,
            enum: ['user', 'assistant', 'system'],
            default: 'user'
        },
        message: {
            type: String,
            required: true,
            trim: true,
            maxlength: 2000
        },
        socketId: {
            type: String,
            default: ''
        },
        room: {
            type: String,
            default: 'general'
        },
        time: {
            type: String,
            default: () => new Date().toLocaleTimeString()
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model('Message', messageSchema);
