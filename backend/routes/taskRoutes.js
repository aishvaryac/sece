
const express = require('express');
const router = express.Router();

const {
    createTask,
    getTasks,
    getTaskById,
    updateTask,
    deleteTask
} = require('../controllers/taskControllers');

// CREATE TASK
router.post('/create', createTask);

// GET ALL TASKS
router.get('/getTask', getTasks);

// GET TASK BY ID
router.get('/getTask/:id', getTaskById);

// UPDATE TASK
router.put('/update/:id', updateTask);

// DELETE TASK
router.delete('/delete/:id', deleteTask);

module.exports = router;
