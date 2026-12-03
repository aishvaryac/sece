const openrouter = require('../config/openrouter');

const askAi = async (req, res) => {
    try {
        const prompt = req.body?.prompt;

        if (typeof prompt !== 'string' || !prompt.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a non-empty prompt in JSON body.'
            });
        }

        if (!process.env.OPENROUTER_API_KEY) {
            return res.status(503).json({
                success: false,
                message: 'OPENROUTER_API_KEY is missing from backend .env'
            });
        }

        const completion = await openrouter.chat.completions.create({
            model: process.env.OPENROUTER_MODEL || 'nvidia/nemotron-3-ultra-550b-a55b:free',
            messages: [{ role: 'user', content: prompt.trim() }],
            max_tokens: 1000
        });

        const answer = completion.choices?.[0]?.message?.content;
        if (!answer) {
            return res.status(502).json({
                success: false,
                message: 'OpenRouter returned no answer. Check model availability.'
            });
        }

        return res.status(200).json({ success: true, answer });
    } catch (error) {
        console.error('OpenRouter request failed:', error.status || '', error.message);
        return res.status(error.status || 502).json({
            success: false,
            message: 'OpenRouter AI request failed',
            error: error.message
        });
    }
};

module.exports = askAi;
