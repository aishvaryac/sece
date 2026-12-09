
const express = require('express');
const app = express();

app.use(express.json());

const students = [
    { id: 1, name: 'John Doe', dept: 'AIDS' },
    { id: 2, name: 'Jane Smith', dept: 'CSE' },
    { id: 3, name: 'Alice Johnson', dept: 'IT' }
];

// GET ALL STUDENTS
app.get('/students', (req, res) => {
    res.status(200).json({
        success: true,
        data: students
    });
});

// GET PARTICULAR STUDENT BY ID
app.get('/students/:id', (req, res) => {
    const student = students.find(
        s => s.id === Number(req.params.id)
    );

    if (!student) {
        return res.status(404).json({
            success: false,
            message: 'Student not found'
        });
    }

    res.status(200).json({
        success: true,
        data: student
    });
});

module.exports = app;
