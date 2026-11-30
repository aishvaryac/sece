
const express = require('express');
const router = express.Router();

const {
    createTask,
    getTasks,
    getTaskById,
    updateTask,
    deleteTask
} = require('../controllers/taskControllers');

// CREATE
router.post('/create', createTask);

// READ ALL
router.get('/getTask', getTasks);

// READ BY ID
router.get('/getTask/:id', getTaskById);

// UPDATE
router.put('/update/:id', updateTask);

// DELETE
router.delete('/delete/:id', deleteTask);

module.exports = router;
