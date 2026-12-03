<<<<<<< HEAD
=======

>>>>>>> c08e1632e89c8186dc445a704aafce6845da9c6c
const express = require('express');
const router = express.Router();

const {
    createTask,
    getTasks,
    getTaskById,
    updateTask,
    deleteTask
} = require('../controllers/taskControllers');

<<<<<<< HEAD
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
=======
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
>>>>>>> c08e1632e89c8186dc445a704aafce6845da9c6c
