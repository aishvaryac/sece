const errorHandler = (err, req, res, next) => {
    console.error('ERROR:', err.message);

    // OPENROUTER API ERROR
    if (err.status) {
        return res.status(err.status).json({
            success: false,
            message: 'AI API request failed',
            error: err.message
        });
    }

    // GENERAL SERVER ERROR
    return res.status(500).json({
        success: false,
        message: 'Internal Server Error',
        error: err.message
    });
};

module.exports = errorHandler;