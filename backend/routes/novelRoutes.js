const express = require('express');
const db = require('../config/db');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// Lấy danh sách tất cả truyện (Trang chủ + Tìm kiếm) - Công khai
router.get('/', async (req, res) => {
    const { search } = req.query;
    try {
        let query = `
            SELECT n.*, u.display_name AS author_name, u.username AS author_username
            FROM novels n
            JOIN users u ON n.user_id = u.id
        `;
        const params = [];

        if (search) {
            query += ' WHERE n.title LIKE ?';
            params.push(`%${search}%`);
        }

         if (sort === 'views') {
            query += ' ORDER BY n.views DESC, n.updated_at DESC';
        } else {
            query += ' ORDER BY n.updated_at DESC';
        }

        if (limit && !isNaN(parseInt(limit, 10))) {
            query += ' LIMIT ?';
            params.push(parseInt(limit, 10));
        }

        const [novels] = await db.query(query, params);
        res.json(novels);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Lỗi server khi tải danh sách truyện.' });
    }
});

// Lấy danh sách truyện của TÔI (Dành cho trang Quản lý đăng truyện)
// Lưu ý: Đặt route /my trước /:id để Express không nhầm "my" là một ID
router.get('/my', authMiddleware, async (req, res) => {
    try {
        const [novels] = await db.query(
            'SELECT * FROM novels WHERE user_id = ? ORDER BY updated_at DESC',
            [req.user.id]
        );
        res.json(novels);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Lỗi server.' });
    }
});

// Lấy chi tiết 1 truyện + Danh sách Tập & Chương - Công khai
router.get('/:id', async (req, res) => {
    const novelId = req.params.id;
    try {
        const [novels] = await db.query(
            `SELECT n.*, u.display_name AS author_name, u.username AS author_username
             FROM novels n
             JOIN users u ON n.user_id = u.id
             WHERE n.id = ?`,
            [novelId]
        );

        if (novels.length === 0) {
            return res.status(404).json({ message: 'Không tìm thấy truyện.' });
        }

        const novel = novels[0];

        // Lấy các tập của truyện
        const [volumes] = await db.query(
            'SELECT * FROM volumes WHERE novel_id = ? ORDER BY volume_number ASC',
            [novelId]
        );

        // Lấy danh sách chương (chỉ lấy tiêu đề & số thứ tự, không lấy content cho nhẹ)
        const [chapters] = await db.query(
            `SELECT c.id, c.volume_id, c.title, c.chapter_number, c.created_at
             FROM chapters c
             JOIN volumes v ON c.volume_id = v.id
             WHERE v.novel_id = ?
             ORDER BY v.volume_number ASC, c.chapter_number ASC`,
            [novelId]
        );

        // Gom các chương vào từng Tập tương ứng
        const volumesWithChapters = volumes.map(vol => ({
            ...vol,
            chapters: chapters.filter(ch => ch.volume_id === vol.id)
        }));

        res.json({
            ...novel,
            volumes: volumesWithChapters
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Lỗi server khi tải chi tiết truyện.' });
    }
});

// Tạo truyện mới - Cần đăng nhập
router.post('/', authMiddleware, async (req, res) => {
    const { title, cover_image, description, status } = req.body;
    if (!title) {
        return res.status(400).json({ message: 'Tên truyện không được để trống.' });
    }

    try {
        const [result] = await db.query(
            'INSERT INTO novels (user_id, title, cover_image, description, status) VALUES (?, ?, ?, ?, ?)',
            [req.user.id, title, cover_image || null, description || '', status || 'ongoing']
        );

        res.status(201).json({
            message: 'Tạo truyện mới thành công!',
            novelId: result.insertId
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Lỗi server khi tạo truyện.' });
    }
});

// Cập nhật thông tin truyện - Chỉ chủ sở hữu
router.put('/:id', authMiddleware, async (req, res) => {
    const novelId = req.params.id;
    const { title, cover_image, description, status } = req.body;

    try {
        const [novels] = await db.query('SELECT user_id FROM novels WHERE id = ?', [novelId]);
        if (novels.length === 0) return res.status(404).json({ message: 'Không tìm thấy truyện.' });
        if (novels[0].user_id !== req.user.id) {
            return res.status(403).json({ message: 'Bạn không có quyền sửa truyện này.' });
        }

        await db.query(
            'UPDATE novels SET title = ?, cover_image = ?, description = ?, status = ? WHERE id = ?',
            [title, cover_image, description, status, novelId]
        );

        res.json({ message: 'Cập nhật truyện thành công!' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Lỗi server khi cập nhật truyện.' });
    }
});

// Xóa truyện - Chỉ chủ sở hữu
router.delete('/:id', authMiddleware, async (req, res) => {
    const novelId = req.params.id;
    try {
        const [novels] = await db.query('SELECT user_id FROM novels WHERE id = ?', [novelId]);
        if (novels.length === 0) return res.status(404).json({ message: 'Không tìm thấy truyện.' });
        if (novels[0].user_id !== req.user.id) {
            return res.status(403).json({ message: 'Bạn không có quyền xóa truyện này.' });
        }

        await db.query('DELETE FROM novels WHERE id = ?', [novelId]);
        res.json({ message: 'Đã xóa truyện.' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Lỗi server khi xóa truyện.' });
    }
});

// Tạo Tập (Volume) mới cho truyện - Chỉ chủ sở hữu
router.post('/:novelId/volumes', authMiddleware, async (req, res) => {
    const { novelId } = req.params;
    const { title, volume_number, cover_image } = req.body;

    if (!title || volume_number === undefined) {
        return res.status(400).json({ message: 'Vui lòng nhập tên tập và số thứ tự tập.' });
    }

    try {
        const [novels] = await db.query('SELECT user_id FROM novels WHERE id = ?', [novelId]);
        if (novels.length === 0) return res.status(404).json({ message: 'Không tìm thấy truyện.' });
        if (novels[0].user_id !== req.user.id) {
            return res.status(403).json({ message: 'Bạn không có quyền thêm tập cho truyện này.' });
        }

        const [result] = await db.query(
            'INSERT INTO volumes (novel_id, title, volume_number, cover_image) VALUES (?, ?, ?, ?)',
            [novelId, title, volume_number, cover_image || null]
        );

        res.status(201).json({
            message: 'Tạo tập mới thành công!',
            volumeId: result.insertId
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Lỗi server khi tạo tập.' });
    }
});

module.exports = router;