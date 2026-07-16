const express = require('express');
const upload = require('../middleware/uploadMiddleware');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// POST /api/upload?type=cover hoặc ?type=illustration
router.post('/', authMiddleware, (req, res) => {
    upload.single('image')(req, res, (err) => {
        if (err) {
            return res.status(400).json({ message: err.message });
        }
        if (!req.file) {
            return res.status(400).json({ message: 'Vui lòng chọn một file ảnh.' });
        }

        const folder = req.query.type === 'cover' ? 'covers' : 'illustrations';
        const relativePath = `/uploads/${folder}/${req.file.filename}`;
        const fullUrl = `${req.protocol}://${req.get('host')}${relativePath}`;

        res.status(201).json({
            message: 'Upload ảnh thành công!',
            path: relativePath, // Dùng lưu cover_image
            url: fullUrl        // Dùng chèn trực tiếp vào thẻ <img> trong chương
        });
    });
});

module.exports = router;