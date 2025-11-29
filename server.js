const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
// Nếu môi trường có biến PORT thì lấy, không thì dùng 3000
const PORT = process.env.PORT || 3000;

// 1. Cấu hình Server để đọc dữ liệu từ form và file tĩnh (Frontend)
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// 2. Tạo Database SQLite (lưu trong bộ nhớ tạm cho nhanh, tắt server là mất)
const db = new sqlite3.Database(':memory:');

// Tạo bảng Users và thêm sẵn 1 tài khoản mẫu
db.serialize(() => {
    db.run("CREATE TABLE users (username TEXT, password TEXT)");
    const stmt = db.prepare("INSERT INTO users VALUES (?, ?)");
    stmt.run("admin", "123456"); // Tài khoản mẫu: admin / 123456
    stmt.finalize();
    console.log("--> Đã tạo Database và tài khoản mẫu (admin/123456)");
});

// 3. API Đăng nhập (Frontend sẽ gọi cái này)
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    
    // Kiểm tra trong database
    db.get("SELECT * FROM users WHERE username = ? AND password = ?", [username, password], (err, row) => {
        if (err) {
            res.status(500).json({ success: false, message: "Lỗi Server" });
        } else if (row) {
            // Có tìm thấy user
            res.json({ success: true, message: "Đăng nhập thành công!" });
        } else {
            // Không tìm thấy
            res.json({ success: false, message: "Sai tài khoản hoặc mật khẩu!" });
        }
    });
});

// Chạy server
app.listen(PORT, () => {
    console.log(`Server đang chạy tại http://localhost:${PORT}`);
});