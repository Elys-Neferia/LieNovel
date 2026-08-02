const express = require('express');
const upload = require('../middleware/uploadMiddleware');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

const folderMap = {
    cover: 'covers',
    illustration: 'illustrations',
    avatar: 'avatars',
    banner: 'banners'
};

// POST /api/upload?type=cover|illustration|avatar|banner
router.post('/', authMiddleware, (req, res) => {
    upload.single('image')(req, res, (err) => {
        if (err) {
            return res.status(400).json({ message: err.message });
        }
        if (!req.file) {
            return res.status(400).json({ message: 'Vui lòng chọn một file ảnh.' });
        }

        const folder = folderMap[req.query.type] || 'illustrations';
        const relativePath = `/uploads/${folder}/${req.file.filename}`;
        const fullUrl = `${req.protocol}://${req.get('host')}${relativePath}`;

        res.status(201).json({
            message: 'Upload ảnh thành công!',
            path: relativePath,
            url: fullUrl
        });
    });
});

module.exports = router;