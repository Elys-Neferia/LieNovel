const express = require("express");
const db = require("../config/db");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Lấy danh sách bình luận theo chapterId hoặc novelId - Công khai
router.get("/", async (req, res) => {
  const { novelId, chapterId } = req.query;

  if (!novelId && !chapterId) {
    return res.status(400).json({ message: "Thiếu novelId hoặc chapterId." });
  }

  try {
    let query = `
            SELECT c.*, 
                  u.username, u.display_name, u.avatar_url,
                  u.avatar_frame, u.nameplate_theme, u.name_effect, u.custom_frame_url,
                  ch.chapter_number, ch.title AS chapter_title
            FROM comments c
            JOIN users u ON c.user_id = u.id
            LEFT JOIN chapters ch ON c.chapter_id = ch.id
        `;
    const params = [];

    if (chapterId) {
      query += " WHERE c.chapter_id = ?";
      params.push(chapterId);
    } else {
      query += " WHERE c.novel_id = ?";
      params.push(novelId);
    }

    query += " ORDER BY c.created_at DESC";

    const [comments] = await db.query(query, params);
    res.json(comments);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Lỗi server khi tải bình luận." });
  }
});

// Đăng bình luận mới - Cần đăng nhập
router.post("/", authMiddleware, async (req, res) => {
  const { novel_id, chapter_id, content } = req.body;

  if (!novel_id || !content || !content.trim()) {
    return res
      .status(400)
      .json({ message: "Nội dung bình luận không được để trống." });
  }

  try {
    const [result] = await db.query(
      "INSERT INTO comments (user_id, novel_id, chapter_id, content) VALUES (?, ?, ?, ?)",
      [req.user.id, novel_id, chapter_id || null, content.trim()],
    );

    const [rows] = await db.query(
      `SELECT c.*, 
                u.username, u.display_name, u.avatar_url,
                u.avatar_frame, u.nameplate_theme, u.name_effect, u.custom_frame_url,
                ch.chapter_number, ch.title AS chapter_title
             FROM comments c
             JOIN users u ON c.user_id = u.id
             LEFT JOIN chapters ch ON c.chapter_id = ch.id
             WHERE c.id = ?`,
      [result.insertId],
    );

    res.status(201).json(rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Lỗi server khi gửi bình luận." });
  }
});

router.delete("/:id", authMiddleware, async (req, res) => {
  const commentId = req.params.id;
  try {
    const [rows] = await db.query("SELECT user_id FROM comments WHERE id = ?", [
      commentId,
    ]);
    if (rows.length === 0) {
      return res.status(404).json({ message: "Không tìm thấy bình luận." });
    }
    if (rows[0].user_id !== req.user.id && req.user.role !== "admin") {
      return res
        .status(403)
        .json({ message: "Bạn không có quyền xóa bình luận này." });
    }

    await db.query("DELETE FROM comments WHERE id = ?", [commentId]);
    res.json({ message: "Đã xóa bình luận." });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Lỗi server khi xóa bình luận." });
  }
});

module.exports = router;
