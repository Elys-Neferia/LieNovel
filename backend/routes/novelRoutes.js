const express = require('express');
const db = require('../config/db');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// Lấy danh sách truyện (Trang chủ + Thư viện lọc nâng cao + Xếp hạng)
router.get('/', async (req, res) => {
    const { search, genre, status, sort, limit } = req.query;
    try {
        let query = `
            SELECT DISTINCT n.*, u.display_name AS author_name, u.username AS author_username
            FROM novels n
            JOIN users u ON n.user_id = u.id
        `;
        const conditions = [];
        const params = [];

        if (genre) {
            query += `
                JOIN novel_genres ng ON n.id = ng.novel_id
                JOIN genres g ON ng.genre_id = g.id
            `;
            conditions.push('g.slug = ?');
            params.push(genre);
        }

        if (search) {
            conditions.push('n.title LIKE ?');
            params.push(`%${search}%`);
        }

        if (status && ['ongoing', 'completed', 'hiatus'].includes(status)) {
            conditions.push('n.status = ?');
            params.push(status);
        }

        if (conditions.length > 0) {
            query += ' WHERE ' + conditions.join(' AND ');
        }

        if (sort === 'views') {
            query += ' ORDER BY n.views DESC, n.updated_at DESC';
        } else if (sort === 'newest') {
            query += ' ORDER BY n.created_at DESC';
        } else {
            query += ' ORDER BY n.updated_at DESC';
        }

        if (limit && !isNaN(parseInt(limit, 10))) {
            query += ' LIMIT ?';
            params.push(parseInt(limit, 10));
        }

        const [novels] = await db.query(query, params);

        // Gắn danh sách thể loại cho từng truyện trả về
        if (novels.length > 0) {
            const novelIds = novels.map(n => n.id);
            const [genreRows] = await db.query(
                `SELECT ng.novel_id, g.id, g.name, g.slug
                 FROM novel_genres ng
                 JOIN genres g ON ng.genre_id = g.id
                 WHERE ng.novel_id IN (?)`,
                [novelIds]
            );

            novels.forEach(novel => {
                novel.genres = genreRows
                    .filter(g => g.novel_id === novel.id)
                    .map(({ id, name, slug }) => ({ id, name, slug }));
            });
        }

        res.json(novels);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Lỗi server khi tải danh sách truyện.' });
    }
});

// Lấy danh sách truyện của TÔI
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

// Lấy chi tiết 1 truyện + Thể loại + Tập & Chương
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

        const [genres] = await db.query(
            `SELECT g.id, g.name, g.slug
             FROM genres g
             JOIN novel_genres ng ON g.id = ng.genre_id
             WHERE ng.novel_id = ?`,
            [novelId]
        );

        const [volumes] = await db.query(
            'SELECT * FROM volumes WHERE novel_id = ? ORDER BY volume_number ASC',
            [novelId]
        );

        const [chapters] = await db.query(
            `SELECT c.id, c.volume_id, c.title, c.chapter_number, c.created_at
             FROM chapters c
             JOIN volumes v ON c.volume_id = v.id
             WHERE v.novel_id = ?
             ORDER BY v.volume_number ASC, c.chapter_number ASC`,
            [novelId]
        );

        const volumesWithChapters = volumes.map(vol => ({
            ...vol,
            chapters: chapters.filter(ch => ch.volume_id === vol.id)
        }));

        res.json({
            ...novel,
            genres,
            volumes: volumesWithChapters
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Lỗi server khi tải chi tiết truyện.' });
    }
});

// 4. Tạo truyện mới (kèm thể loại)
router.post('/', authMiddleware, async (req, res) => {
    const { title, cover_image, description, status, genre_ids } = req.body;
    if (!title) {
        return res.status(400).json({ message: 'Tên truyện không được để trống.' });
    }

    try {
        const [result] = await db.query(
            'INSERT INTO novels (user_id, title, cover_image, description, status) VALUES (?, ?, ?, ?, ?)',
            [req.user.id, title, cover_image || null, description || '', status || 'ongoing']
        );

        const novelId = result.insertId;

        if (Array.isArray(genre_ids) && genre_ids.length > 0) {
            const values = genre_ids.map(gId => [novelId, Number(gId)]);
            await db.query('INSERT IGNORE INTO novel_genres (novel_id, genre_id) VALUES ?', [values]);
        }

        res.status(201).json({
            message: 'Tạo truyện mới thành công!',
            novelId
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Lỗi server khi tạo truyện.' });
    }
});

// Cập nhật thông tin truyện (kèm thể loại)
router.put('/:id', authMiddleware, async (req, res) => {
    const novelId = req.params.id;
    const { title, cover_image, description, status, genre_ids } = req.body;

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

        if (Array.isArray(genre_ids)) {
            await db.query('DELETE FROM novel_genres WHERE novel_id = ?', [novelId]);
            if (genre_ids.length > 0) {
                const values = genre_ids.map(gId => [novelId, Number(gId)]);
                await db.query('INSERT IGNORE INTO novel_genres (novel_id, genre_id) VALUES ?', [values]);
            }
        }

        res.json({ message: 'Cập nhật truyện thành công!' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Lỗi server khi cập nhật truyện.' });
    }
});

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