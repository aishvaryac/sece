<<<<<<< HEAD
const Task = require('../models/Task');
const mongoose = require('mongoose');

const createTask = async (req, res, next) => {
    try {
        const { title, description = '', status, priority } = req.body || {};

        if (typeof title !== 'string' || !title.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Task title is required'
=======

const Task = require('../models/Task');
const mongoose = require('mongoose');

// 1. CREATE TASK
const createTask = async (req, res, next) => {
    try {
        const { title, description, status, priority } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Title is required'
>>>>>>> c08e1632e89c8186dc445a704aafce6845da9c6c
            });
        }

        const task = await Task.create({
<<<<<<< HEAD
            title: title.trim(),
            description,
            status,
            priority,
            user: req.user.id
=======
            title,
            description,
            status,
            priority
>>>>>>> c08e1632e89c8186dc445a704aafce6845da9c6c
        });

        return res.status(201).json({
            success: true,
            message: 'Task created successfully',
            data: task
        });
<<<<<<< HEAD
=======

>>>>>>> c08e1632e89c8186dc445a704aafce6845da9c6c
    } catch (error) {
        next(error);
    }
};

<<<<<<< HEAD
const getTasks = async (req, res, next) => {
    try {
        const tasks = await Task.find({ user: req.user.id }).sort({ createdAt: -1 });
=======
// 2. GET ALL TASKS
const getTasks = async (req, res, next) => {
    try {
        const tasks = await Task.find().sort({ createdAt: -1 });

>>>>>>> c08e1632e89c8186dc445a704aafce6845da9c6c
        return res.status(200).json({
            success: true,
            count: tasks.length,
            data: tasks
        });
<<<<<<< HEAD
=======

>>>>>>> c08e1632e89c8186dc445a704aafce6845da9c6c
    } catch (error) {
        next(error);
    }
};

<<<<<<< HEAD
const getTaskById = async (req, res, next) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: 'Invalid task ID' });
        }

        const task = await Task.findOne({ _id: id, user: req.user.id });
        if (!task) {
            return res.status(404).json({ success: false, message: 'Task not found' });
        }

        return res.status(200).json({ success: true, data: task });
=======
// 3. GET TASK BY ID
const getTaskById = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid task ID'
            });
        }

        const task = await Task.findById(id);

        if (!task) {
            return res.status(404).json({
                success: false,
                message: 'Task not found'
            });
        }

        return res.status(200).json({
            success: true,
            data: task
        });

>>>>>>> c08e1632e89c8186dc445a704aafce6845da9c6c
    } catch (error) {
        next(error);
    }
};

<<<<<<< HEAD
const updateTask = async (req, res, next) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: 'Invalid task ID' });
        }

        const { title, description, status, priority } = req.body || {};
        const updates = {};
        if (title !== undefined) {
            if (typeof title !== 'string' || !title.trim()) {
                return res.status(400).json({ success: false, message: 'Task title cannot be empty' });
            }
            updates.title = title.trim();
        }
=======
// 4. UPDATE TASK
const updateTask = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid task ID'
            });
        }

        const { title, description, status, priority } = req.body;

        const updates = {};

        if (title !== undefined) updates.title = title;
>>>>>>> c08e1632e89c8186dc445a704aafce6845da9c6c
        if (description !== undefined) updates.description = description;
        if (status !== undefined) updates.status = status;
        if (priority !== undefined) updates.priority = priority;

<<<<<<< HEAD
        if (!Object.keys(updates).length) {
            return res.status(400).json({ success: false, message: 'No update data provided' });
        }

        const task = await Task.findOneAndUpdate(
            { _id: id, user: req.user.id },
            { $set: updates },
            { new: true, runValidators: true }
        );

        if (!task) {
            return res.status(404).json({ success: false, message: 'Task not found' });
=======
        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: 'No update data provided'
            });
        }

        const task = await Task.findByIdAndUpdate(
            id,
            { $set: updates },
            {
                new: true,
                runValidators: true
            }
        );

        if (!task) {
            return res.status(404).json({
                success: false,
                message: 'Task not found'
            });
>>>>>>> c08e1632e89c8186dc445a704aafce6845da9c6c
        }

        return res.status(200).json({
            success: true,
            message: 'Task updated successfully',
            data: task
        });
<<<<<<< HEAD
=======

>>>>>>> c08e1632e89c8186dc445a704aafce6845da9c6c
    } catch (error) {
        next(error);
    }
};

<<<<<<< HEAD
const deleteTask = async (req, res, next) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: 'Invalid task ID' });
        }

        const task = await Task.findOneAndDelete({ _id: id, user: req.user.id });
        if (!task) {
            return res.status(404).json({ success: false, message: 'Task not found' });
=======
// 5. DELETE TASK
const deleteTask = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid task ID'
            });
        }

        const task = await Task.findByIdAndDelete(id);

        if (!task) {
            return res.status(404).json({
                success: false,
                message: 'Task not found'
            });
>>>>>>> c08e1632e89c8186dc445a704aafce6845da9c6c
        }

        return res.status(200).json({
            success: true,
            message: 'Task deleted successfully'
        });
<<<<<<< HEAD
=======

>>>>>>> c08e1632e89c8186dc445a704aafce6845da9c6c
    } catch (error) {
        next(error);
    }
};

<<<<<<< HEAD
module.exports = { createTask, getTasks, getTaskById, updateTask, deleteTask };
=======
// EXPORT FUNCTIONS
module.exports = {
    createTask,
    getTasks,
    getTaskById,
    updateTask,
    deleteTask
};
>>>>>>> c08e1632e89c8186dc445a704aafce6845da9c6c
