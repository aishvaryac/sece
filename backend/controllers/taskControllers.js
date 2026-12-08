const Task = require('../models/Task');
const mongoose = require('mongoose');
const { readStore, writeStore, generateId } = require('../utils/localStore');

const isDbConnected = () => mongoose.connection.readyState === 1;
const VALID_STATUSES = ['pending', 'in progress', 'completed'];
const VALID_PRIORITIES = ['low', 'medium', 'high'];

const createTask = async (req, res, next) => {
    try {
        const {
            title,
            description = '',
            status = 'pending',
            priority = 'medium',
            socketId = ''
        } = req.body || {};

        if (typeof title !== 'string' || !title.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Task title is required'
            });
        }

        if (!VALID_STATUSES.includes(status) || !VALID_PRIORITIES.includes(priority)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid task status or priority'
            });
        }

        const cleanSocketId = typeof socketId === 'string' ? socketId.trim().slice(0, 128) : '';

        let task;
        if (isDbConnected()) {
            task = await Task.create({
                title: title.trim(),
                description,
                status,
                priority,
                user: req.user.id,
                socketId: cleanSocketId
            });
        } else {
            const store = readStore();
            const now = new Date().toISOString();
            task = {
                _id: generateId(),
                title: title.trim(),
                description: typeof description === 'string' ? description.trim() : '',
                status,
                priority,
                user: String(req.user.id),
                socketId: cleanSocketId,
                createdAt: now,
                updatedAt: now
            };
            store.tasks.unshift(task);
            writeStore(store);
        }

        const io = req.app?.get('io');
        if (io) {
            io.emit('task:created', task);
        }

        return res.status(201).json({
            success: true,
            message: 'Task created successfully',
            data: task
        });
    } catch (error) {
        next(error);
    }
};

const getTasks = async (req, res, next) => {
    try {
        let tasks;
        if (isDbConnected()) {
            tasks = await Task.find({ user: req.user.id }).sort({ createdAt: -1 });
        } else {
            const store = readStore();
            tasks = store.tasks
                .filter((t) => t.user === String(req.user.id))
                .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        }

        return res.status(200).json({
            success: true,
            count: tasks.length,
            data: tasks
        });
    } catch (error) {
        next(error);
    }
};

const getTaskById = async (req, res, next) => {
    try {
        const { id } = req.params;
        let task;

        if (isDbConnected()) {
            if (!mongoose.Types.ObjectId.isValid(id)) {
                return res.status(400).json({ success: false, message: 'Invalid task ID' });
            }
            task = await Task.findOne({ _id: id, user: req.user.id });
        } else {
            const store = readStore();
            task = store.tasks.find((t) => t._id === id && t.user === String(req.user.id));
        }

        if (!task) {
            return res.status(404).json({ success: false, message: 'Task not found' });
        }

        return res.status(200).json({ success: true, data: task });
    } catch (error) {
        next(error);
    }
};

const updateTask = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { title, description, status, priority, socketId } = req.body || {};
        const updates = {};

        if (title !== undefined) {
            if (typeof title !== 'string' || !title.trim()) {
                return res.status(400).json({ success: false, message: 'Task title cannot be empty' });
            }
            updates.title = title.trim();
        }
        if (description !== undefined) updates.description = description;
        if (status !== undefined) {
            if (!VALID_STATUSES.includes(status)) {
                return res.status(400).json({ success: false, message: 'Invalid task status' });
            }
            updates.status = status;
        }
        if (priority !== undefined) {
            if (!VALID_PRIORITIES.includes(priority)) {
                return res.status(400).json({ success: false, message: 'Invalid task priority' });
            }
            updates.priority = priority;
        }
        if (typeof socketId === 'string' && socketId.trim()) {
            updates.socketId = socketId.trim().slice(0, 128);
        }

        if (!Object.keys(updates).length) {
            return res.status(400).json({ success: false, message: 'No update data provided' });
        }

        let task;
        if (isDbConnected()) {
            if (!mongoose.Types.ObjectId.isValid(id)) {
                return res.status(400).json({ success: false, message: 'Invalid task ID' });
            }
            task = await Task.findOneAndUpdate(
                { _id: id, user: req.user.id },
                { $set: updates },
                { new: true, runValidators: true }
            );
        } else {
            const store = readStore();
            const index = store.tasks.findIndex((t) => t._id === id && t.user === String(req.user.id));
            if (index !== -1) {
                store.tasks[index] = {
                    ...store.tasks[index],
                    ...updates,
                    updatedAt: new Date().toISOString()
                };
                task = store.tasks[index];
                writeStore(store);
            }
        }

        if (!task) {
            return res.status(404).json({ success: false, message: 'Task not found' });
        }

        const io = req.app?.get('io');
        if (io) {
            io.emit('task:updated', task);
        }

        return res.status(200).json({
            success: true,
            message: 'Task updated successfully',
            data: task
        });
    } catch (error) {
        next(error);
    }
};

const deleteTask = async (req, res, next) => {
    try {
        const { id } = req.params;
        let task;

        if (isDbConnected()) {
            if (!mongoose.Types.ObjectId.isValid(id)) {
                return res.status(400).json({ success: false, message: 'Invalid task ID' });
            }
            task = await Task.findOneAndDelete({ _id: id, user: req.user.id });
        } else {
            const store = readStore();
            const index = store.tasks.findIndex((t) => t._id === id && t.user === String(req.user.id));
            if (index !== -1) {
                [task] = store.tasks.splice(index, 1);
                writeStore(store);
            }
        }

        if (!task) {
            return res.status(404).json({ success: false, message: 'Task not found' });
        }

        const io = req.app?.get('io');
        if (io) {
            io.emit('task:deleted', { _id: id });
        }

        return res.status(200).json({
            success: true,
            message: 'Task deleted successfully'
        });
    } catch (error) {
        next(error);
    }
};

module.exports = { createTask, getTasks, getTaskById, updateTask, deleteTask };
