const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
require('dotenv').config();


require('./config/db');

const authRoutes = require('./routes/authRoutes');

const app = express();

// Tự động tạo thư mục uploads nếu chưa có
const uploadDirs = ['uploads/covers', 'uploads/illustrations'];
uploadDirs.forEach(dir => {
    const fullPath = path.join(__dirname, dir);
    if (!fs.existsSync(fullPath)) {
        fs.mkdirSync(fullPath, { recursive: true });
    }
});

app.use(cors()); // Cho phép React gọi API
app.use(express.json()); // Đọc dữ liệu JSON từ body

// Mở quyền truy cập công khai thư mục ảnh uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/auth', authRoutes);

// Route kiểm tra server
app.get('/', (req, res) => {
    res.send('Light Novel API đang chạy!');
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server đang chạy tại http://localhost:${PORT}`);
});