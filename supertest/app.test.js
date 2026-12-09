
const request = require('supertest');
const app = require('./app');

describe('GET Student API', () => {

    // Get all student data
    test('should get all students', async () => {
        const res = await request(app).get('/students');

        expect(res.statusCode).toBe(200);
        expect(res.body.success).toBe(true);
        expect(res.body.data.length).toBe(3);
    });

    // Get particular student
    test('should get student by ID', async () => {
        const res = await request(app).get('/students/2');

        expect(res.statusCode).toBe(200);
        expect(res.body.data.name).toBe('Jane Smith');
        expect(res.body.data.dept).toBe('CSE');
    });

    // Check unavailable student
    test('should return 404 if student not found', async () => {
        const res = await request(app).get('/students/10');

        expect(res.statusCode).toBe(404);
    });

});
