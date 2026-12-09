const openrouter = require('../config/openrouter');

const askAi = async (req, res) => {
    try {
        const { prompt } = req.body;

        if (!prompt || typeof prompt !== 'string') {
            return res.status(400).json({
                success: false,
                message: 'Prompt is required'
            });
        }

        console.log('AI Request Received');

        const response = await openrouter.chat.completions.create({
            model: 'nvidia/nemotron-3-ultra-550b-a55b:free',

            messages: [
                {
                    role: 'user',
                    content: prompt.trim()
                }
            ],

            max_tokens: 1000
        });

        const answer = response.choices[0].message.content;

        return res.status(200).json({
            success: true,
            answer: answer
        });

    } catch (error) {
        console.error('OpenRouter Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'AI request failed',
            error: error.message
        });
    }
};

module.exports = askAi;