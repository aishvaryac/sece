const OpenAI = require('openai');

const apiKey = process.env.OPENROUTER_API_KEY;

const openrouter = new OpenAI({
    baseURL: 'https://openrouter.ai/api/v1',
    apiKey: apiKey || 'missing-key',
    defaultHeaders: {
        'HTTP-Referer': process.env.OPENROUTER_REFERER || 'http://localhost:5173',
        'X-Title': 'PulseWorks AI'
    }
});

module.exports = openrouter;
