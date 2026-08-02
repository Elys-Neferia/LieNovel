const express = require('express');
const db = require('../config/db');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// Tất cả API trong file này đều yêu cầu đăng nhập
router.use(authMiddleware);

// Lấy trạng thái của 1 bộ truyện đối với user (Đã theo dõi chưa + Chương đang đọc dở)
router.get('/novel-status/:novelId', async (req, res) => {
    const { novelId } = req.params;
    try {
        const [bm] = await db.query(
            'SELECT 1 FROM bookmarks WHERE user_id = ? AND novel_id = ?',
            [req.user.id, novelId]
        );

        const [hist] = await db.query(
            `SELECT rh.chapter_id, c.chapter_number, c.title AS chapter_title, rh.updated_at
             FROM reading_history rh
             JOIN chapters c ON rh.chapter_id = c.id
             WHERE rh.user_id = ? AND rh.novel_id = ?`,
            [req.user.id, novelId]
        );

        res.json({
            bookmarked: bm.length > 0,
            lastRead: hist[0] || null
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Lỗi server.' });
    }
});

// Lấy danh sách Truyện đã theo dõi (Bookmarks)
router.get('/bookmarks', async (req, res) => {
    try {
        const [rows] = await db.query(
            `SELECT n.*, u.display_name AS author_name, u.username AS author_username, b.created_at AS bookmarked_at
             FROM bookmarks b
             JOIN novels n ON b.novel_id = n.id
             JOIN users u ON n.user_id = u.id
             WHERE b.user_id = ?
             ORDER BY b.created_at DESC`,
            [req.user.id]
        );
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Lỗi khi tải danh sách theo dõi.' });
    }
});

// Bật / Tắt Theo dõi truyện (Toggle Bookmark)
router.post('/bookmarks/:novelId', async (req, res) => {
    const { novelId } = req.params;
    try {
        const [existing] = await db.query(
            'SELECT 1 FROM bookmarks WHERE user_id = ? AND novel_id = ?',
            [req.user.id, novelId]
        );

        if (existing.length > 0) {
            await db.query(
                'DELETE FROM bookmarks WHERE user_id = ? AND novel_id = ?',
                [req.user.id, novelId]
            );
            return res.json({ bookmarked: false, message: 'Đã bỏ theo dõi truyện.' });
        } else {
            await db.query(
                'INSERT INTO bookmarks (user_id, novel_id) VALUES (?, ?)',
                [req.user.id, novelId]
            );
            return res.json({ bookmarked: true, message: 'Đã thêm vào tủ sách theo dõi!' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Lỗi server khi cập nhật theo dõi.' });
    }
});

// Lấy danh sách Lịch sử đọc gần đây
router.get('/history', async (req, res) => {
    try {
        const [rows] = await db.query(
            `SELECT rh.novel_id, rh.chapter_id, rh.updated_at,
                    n.title AS novel_title, n.cover_image, n.status,
                    c.chapter_number, c.title AS chapter_title,
                    v.volume_number
             FROM reading_history rh
             JOIN novels n ON rh.novel_id = n.id
             JOIN chapters c ON rh.chapter_id = c.id
             JOIN volumes v ON c.volume_id = v.id
             WHERE rh.user_id = ?
             ORDER BY rh.updated_at DESC`,
            [req.user.id]
        );
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Lỗi khi tải lịch sử đọc.' });
    }
});

// Lưu / Cập nhật lịch sử đọc (tự gọi khi mở chương)
router.post('/history', async (req, res) => {
    const { novel_id, chapter_id } = req.body;
    if (!novel_id || !chapter_id) {
        return res.status(400).json({ message: 'Thiếu novel_id hoặc chapter_id.' });
    }

    try {
        await db.query(
            `INSERT INTO reading_history (user_id, novel_id, chapter_id)
             VALUES (?, ?, ?)
             ON DUPLICATE KEY UPDATE chapter_id = VALUES(chapter_id), updated_at = CURRENT_TIMESTAMP`,
            [req.user.id, novel_id, chapter_id]
        );
        res.json({ message: 'Đã lưu lịch sử đọc.' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Lỗi khi lưu lịch sử đọc.' });
    }
});

// Xóa 1 truyện khỏi lịch sử đọc
router.delete('/history/:novelId', async (req, res) => {
    try {
        await db.query(
            'DELETE FROM reading_history WHERE user_id = ? AND novel_id = ?',
            [req.user.id, req.params.novelId]
        );
        res.json({ message: 'Đã xóa khỏi lịch sử đọc.' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Lỗi server.' });
    }
});

module.exports = router;