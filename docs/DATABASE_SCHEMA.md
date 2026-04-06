# Database Schema - Memory-Agent-JS

Sử dụng SQLite (`better-sqlite3`) kết hợp với `sqlite-vec` để quản lý cả dữ liệu quan hệ và dữ liệu vector. File database sẽ được lưu tại thư mục gốc `/data/memory_agent.db`.

## 1. Bảng `sessions`
Quản lý các phiên hội thoại.
- `id`: TEXT (UUID) - Primary Key.
- `title`: TEXT - Tên gợi nhớ.
- `created_at`: DATETIME - Thời gian tạo.
- `updated_at`: DATETIME - Thời gian cập nhật cuối.

## 2. Bảng `messages`
Lưu trữ chi tiết các tin nhắn trong mỗi phiên.
- `id`: INTEGER - Primary Key Auto Increment.
- `session_id`: TEXT - Foreign Key (sessions.id).
- `role`: TEXT - 'user' hoặc 'assistant'.
- `content`: TEXT - Nội dung tin nhắn.
- `tokens`: INTEGER - Số lượng token (Heuristic: words * 1.3).
- `created_at`: DATETIME.

## 3. Bảng `memories`
Lưu trữ tóm tắt và kiến thức dài hạn.
- `id`: INTEGER - Primary Key Auto Increment.
- `session_id`: TEXT - Foreign Key (sessions.id).
- `type`: TEXT - 'micro', 'compressed', 'long-term'.
- `content`: TEXT - Nội dung bản tóm tắt/tri thức.
- `importance`: REAL - Điểm độ quan trọng (0.0 đến 1.0).
- `created_at`: DATETIME.

## 4. Bảng `vec_memories` (Virtual Table)
Sử dụng `sqlite-vec` để tìm kiếm vector.
- `rowid`: INTEGER - Liên kết trực tiếp với `memories.id`.
- `embedding`: VECTOR (FLOAT32) - Dữ liệu vector từ `nomic-embed-text`.

### Mẫu câu lệnh khởi tạo Virtual Table:
```sql
CREATE VIRTUAL TABLE vec_memories USING vec0(
  embedding float[768] -- 768 là số chiều của nomic-embed-text
);
```

### Mẫu câu lệnh Tìm kiếm Semantic (Top 5):
```sql
SELECT
  m.content,
  v.distance
FROM vec_memories v
JOIN memories m ON m.id = v.rowid
WHERE v.embedding MATCH ? -- vector truy vấn
  AND v.k = 5
ORDER BY v.distance;
```

---
> [!IMPORTANT]
> Người dùng cần cài đặt plugin `sqlite-vec` cho SQLite để có thể sử dụng các hàm Vector. Trong Node.js, thư viện `sqlite-vec` (NPM) sẽ tự động handle việc tải plugin vào `better-sqlite3`.
