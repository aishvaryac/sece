const rateLimit = require('express-rate-limit');

const windowMs = Number(process.env.RATE_LIMIT_WINDOW_MS) || 60 * 1000;
const aiMax = Number(process.env.AI_RATE_LIMIT_MAX) || 5;
const apiMax = Number(process.env.RATE_LIMIT_MAX) || 60;

const aiLimiter = rateLimit({
    windowMs,
    limit: aiMax,
    message: {
        success: false,
        message: `Too many AI requests. Limit is ${aiMax} requests per ${Math.round(windowMs / 1000)}s.`
    },
    standardHeaders: 'draft-8',
    legacyHeaders: false
});

const apiLimiter = rateLimit({
    windowMs,
    limit: apiMax,
    message: {
        success: false,
        message: `Too many requests. Limit is ${apiMax} requests per ${Math.round(windowMs / 1000)}s.`
    },
    standardHeaders: 'draft-8',
    legacyHeaders: false
});

module.exports = { aiLimiter, apiLimiter };
