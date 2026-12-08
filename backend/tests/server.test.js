
const express = require('express');
const request = require('supertest');

const app = express();

app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'OK',
        message: 'PulseWorks Backend is running'
    });
});

describe('PulseWorks API Tests', () => {
    test('GET /health should return 200', async () => {
        const response = await request(app).get('/health');

        expect(response.status).toBe(200);
        expect(response.body.status).toBe('OK');
        expect(response.body.message).toBe('PulseWorks Backend is running');
    });
});
