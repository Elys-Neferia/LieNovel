const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../config/db');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

const USER_PUBLIC_FIELDS = `
    id, username, display_name, avatar_url, banner_url, bio, role, created_at,
    avatar_frame, nameplate_theme, name_effect, profile_effect, custom_frame_url
`;

// Cập nhật thông tin hồ sơ
router.put('/profile', authMiddleware, async (req, res) => {
    const { display_name, bio, avatar_url, banner_url } = req.body;

    try {
        await db.query(
            `UPDATE users 
             SET display_name = ?, bio = ?, avatar_url = ?, banner_url = ? 
             WHERE id = ?`,
            [display_name || null, bio || '', avatar_url || null, banner_url || null, req.user.id]
        );

        const [users] = await db.query(
            `SELECT ${USER_PUBLIC_FIELDS}, email FROM users WHERE id = ?`,
            [req.user.id]
        );

        res.json({
            message: 'Cập nhật hồ sơ thành công!',
            user: users[0]
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Lỗi server khi cập nhật hồ sơ.' });
    }
});

// Cập nhật Bộ trang trí Cosmetic (Khung Avatar, Bảng tên, Hiệu ứng)
router.put('/cosmetics', authMiddleware, async (req, res) => {
    const { avatar_frame, nameplate_theme, name_effect, profile_effect, custom_frame_url } = req.body;

    try {
        await db.query(
            `UPDATE users 
             SET avatar_frame = ?, nameplate_theme = ?, name_effect = ?, profile_effect = ?, custom_frame_url = ?
             WHERE id = ?`,
            [
                avatar_frame || 'none',
                nameplate_theme || 'none',
                name_effect || 'none',
                profile_effect || 'none',
                custom_frame_url || null,
                req.user.id
            ]
        );

        const [users] = await db.query(
            `SELECT ${USER_PUBLIC_FIELDS}, email FROM users WHERE id = ?`,
            [req.user.id]
        );

        res.json({
            message: 'Đã lưu bộ trang trí hồ sơ!',
            user: users[0]
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Lỗi server khi lưu hiệu ứng.' });
    }
});

router.put('/password', authMiddleware, async (req, res) => {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword || newPassword.length < 6) {
        return res.status(400).json({ message: 'Mật khẩu mới phải có ít nhất 6 ký tự.' });
    }

    try {
        const [users] = await db.query('SELECT password_hash FROM users WHERE id = ?', [req.user.id]);
        if (users.length === 0) return res.status(404).json({ message: 'Không tìm thấy tài khoản.' });

        const isMatch = await bcrypt.compare(currentPassword, users[0].password_hash);
        if (!isMatch) {
            return res.status(400).json({ message: 'Mật khẩu hiện tại không đúng.' });
        }

        const salt = await bcrypt.genSalt(10);
        const newHash = await bcrypt.hash(newPassword, salt);

        await db.query('UPDATE users SET password_hash = ? WHERE id = ?', [newHash, req.user.id]);
        res.json({ message: 'Đổi mật khẩu thành công!' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Lỗi server khi đổi mật khẩu.' });
    }
});

// Xem hồ sơ công khai
router.get('/:id', async (req, res) => {
    const userId = req.params.id;
    try {
        const [users] = await db.query(
            `SELECT ${USER_PUBLIC_FIELDS} FROM users WHERE id = ?`,
            [userId]
        );

        if (users.length === 0) {
            return res.status(404).json({ message: 'Không tìm thấy người dùng.' });
        }

        const [novels] = await db.query(
            'SELECT * FROM novels WHERE user_id = ? ORDER BY updated_at DESC',
            [userId]
        );

        const [chapterStats] = await db.query(
            `SELECT COUNT(c.id) AS total_chapters
             FROM chapters c
             JOIN volumes v ON c.volume_id = v.id
             JOIN novels n ON v.novel_id = n.id
             WHERE n.user_id = ?`,
            [userId]
        );

        const totalViews = novels.reduce((sum, n) => sum + (Number(n.views) || 0), 0);

        res.json({
            user: users[0],
            novels,
            stats: {
                totalNovels: novels.length,
                totalChapters: chapterStats[0]?.total_chapters || 0,
                totalViews
            }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Lỗi server khi tải hồ sơ.' });
    }
});

module.exports = router;