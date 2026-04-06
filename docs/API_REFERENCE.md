# API Reference - Memory-Agent-JS

Tài liệu này đặc tả các điểm cuối (Endpoints) của REST API để tương tác với Agent.

## 1. Phiên làm việc (Sessions)

### Tạo mới Session
- **Endpoint**: `POST /api/sessions`
- **Request Body**:
  ```json
  {
    "title": "Tên phiên hội thoại (tùy chọn)"
  }
  ```
- **Response**:
  ```json
  {
    "id": "uuid-1234-5678",
    "title": "Tên phiên hội thoại",
    "created_at": "2026-04-06T..."
  }
  ```

---

## 2. Hội thoại (Chat)

### Gửi Tin nhắn và Nhận phản hồi
- **Endpoint**: `POST /api/chat`
- **Request Body**:
  ```json
  {
    "session_id": "uuid-1234-5678",
    "message": "Chào bạn, tên tôi là Hoàn."
  }
  ```
- **Xử lý ngầm**:
  - Tự động tìm kiếm Memory liên quan.
  - Tự động kích hoạt cơ chế `Micro Summary` hoặc `Context Compression`.
- **Response**:
  ```json
  {
    "reply": "Chào anh Hoàn, rất vui được gặp anh!",
    "tokens_used": 150,
    "memory_updated": false
  }
  ```

---

## 3. Bộ nhớ (Memory)

### Tìm kiếm Bộ nhớ Thủ công
- **Endpoint**: `GET /api/memories/search`
- **Query Params**: `query=...&session_id=...`
- **Response**:
  ```json
  [
    {
      "content": "Người dùng tên là Hoàn.",
      "score": 0.92,
      "created_at": "..."
    }
  ]
  ```

### Kích hoạt Tóm tắt Thủ công
- **Endpoint**: `POST /api/memories/extract`
- **Request Body**:
  ```json
  {
    "session_id": "uuid-1234-5678",
    "type": "long-term"
  }
  ```
- **Mô tả**: Ép Agent tiến hành phân tích lịch sử hiện tại để rút trích các kiến thức quan trọng nhất và lưu vào Long-term Memory.

---

## 4. Cấu hình (Settings)

### Thay đổi Model / Provider
- **Endpoint**: `PATCH /api/settings`
- **Description**: Cho phép đổi Model LLM hoặc Provider (Ollama / OpenAI / Gemini) lúc Runtime.
- **Request Body**:
  ```json
  {
    "chat_model": "gemma4:e2b",
    "embedding_model": "nomic-embed-text"
  }
  ```
