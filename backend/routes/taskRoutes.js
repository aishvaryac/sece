const express = require('express');
const router = express.Router();

const {
    createTask,
    getTasks,
    getTaskById,
    updateTask,
    deleteTask
} = require('../controllers/taskControllers');

const { protect } = require('../middleware/authMiddleware');

// CREATE TASK
router.post('/create', protect, createTask);

// GET ALL TASKS
router.get('/getTask', protect, getTasks);

// GET TASK BY ID
router.get('/getTask/:id', protect, getTaskById);

// UPDATE TASK
router.put('/update/:id', protect, updateTask);

// DELETE TASK
router.delete('/delete/:id', protect, deleteTask);

module.exports = router;