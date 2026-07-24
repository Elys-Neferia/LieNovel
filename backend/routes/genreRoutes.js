const express = require('express');
const db = require('../config/db');

const router = express.Router();

// GET /api/genres - Lấy danh sách thể loại kèm số lượng truyện
router.get('/', async (req, res) => {
    try {
        const [genres] = await db.query(`
            SELECT g.*, COUNT(ng.novel_id) AS novel_count
            FROM genres g
            LEFT JOIN novel_genres ng ON g.id = ng.genre_id
            GROUP BY g.id
            ORDER BY g.name ASC
        `);
        res.json(genres);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Lỗi server khi tải thể loại.' });
    }
});

module.exports = router;