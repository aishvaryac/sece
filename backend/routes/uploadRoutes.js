const express = require('express');
const router = express.Router();

const upload = require('../middleware/uploadMiddleware');

const { uploadCloudinary } =
    require('../controllers/uploadController');

router.post(
    '/upload-cloud',
    upload.single('file'),
    uploadCloudinary
);

module.exports = router;