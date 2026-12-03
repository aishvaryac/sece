const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, 'Task title is required'],
            trim: true
        },
<<<<<<< HEAD

=======
>>>>>>> c08e1632e89c8186dc445a704aafce6845da9c6c
        description: {
            type: String,
            default: '',
            trim: true
        },
<<<<<<< HEAD

=======
>>>>>>> c08e1632e89c8186dc445a704aafce6845da9c6c
        status: {
            type: String,
            enum: ['pending', 'in progress', 'completed'],
            default: 'pending'
        },
<<<<<<< HEAD

=======
>>>>>>> c08e1632e89c8186dc445a704aafce6845da9c6c
        priority: {
            type: String,
            enum: ['low', 'medium', 'high'],
            default: 'medium'
<<<<<<< HEAD
        },

        // User who owns this task
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
=======
>>>>>>> c08e1632e89c8186dc445a704aafce6845da9c6c
        }
    },
    {
        timestamps: true
    }
);

<<<<<<< HEAD
// Create Task Model
const Task = mongoose.model('Task', taskSchema);

module.exports = Task;
=======
const Task = mongoose.model('Task', taskSchema);

module.exports = Task;
>>>>>>> c08e1632e89c8186dc445a704aafce6845da9c6c
