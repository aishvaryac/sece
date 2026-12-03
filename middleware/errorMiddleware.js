<<<<<<< HEAD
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
=======

const errorHandler = (err, req, res, next) => {

    const statusCode = res.statusCode === 200 ? 500 : res.statusCode;

    res.status(statusCode).json({
        success: false,
        message: err.message || 'Internal Server Error',
        stack: process.env.NODE_ENV === 'production'
            ? null
            : err.stack
    });

};

module.exports = errorHandler;
>>>>>>> c08e1632e89c8186dc445a704aafce6845da9c6c
