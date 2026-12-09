const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, 'Task title is required'],
            trim: true
        },

        description: {
            type: String,
            default: '',
            trim: true
        },

        status: {
            type: String,
            enum: ['pending', 'in progress', 'completed'],
            default: 'pending'
        },

        priority: {
            type: String,
            enum: ['low', 'medium', 'high'],
            default: 'medium'
        },

        // User who owns this task
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },

        // Socket ID from which the task was created/updated
        socketId: {
            type: String,
            default: ''
        }
    },
    {
        timestamps: true
    }
);

// Create Task Model
const Task = mongoose.model('Task', taskSchema);

module.exports = Task;
