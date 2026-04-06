# Tech Stack - Memory-Agent-JS

## 1. Core Runtime & Framework
- **Node.js (ESM)**: Sử dụng module chuẩn ESM để tương thích tốt nhất với các thư viện hiện đại.
- **Express**: Micro-framework giúp xây dựng REST API mạnh mẽ và tốc độ cao.
- **Environment**: Đa nền tảng (Windows, macOS, Ubuntu). Chạy local hoàn toàn (Private & Secure).
- **Default Port**: `4500` (Tránh xung đột với các port phổ biến như 3000).

## 2. Lưu trữ Dữ liệu (Database)
- **SQLite**: Hệ quản trị cơ sở dữ liệu dạng file siêu nhẹ, không cần cài đặt server phức tạp.
- **better-sqlite3**: Driver SQLite nhanh nhất cho Node.js, hỗ trợ các truy vấn đồng bộ giúp giảm bớt callback hell.
- **sqlite-vec**: 
  - Là phần mở rộng (extension) cho SQLite để lưu trữ và tìm kỉệm vector.
  - Được chọn thay thế cho `sqlite-vss` nhờ khả năng hỗ trợ Windows tốt hơn và hiệu suất cao hơn.

## 3. Trí tuệ Nhân tạo (AI Models)
- **Ollama**: Nền tảng quản lý các mô hình LLM chạy local.
- **Chat Model**: `gemma4:e2b` (hoặc `gemma2:2b` cực nhẹ và thông minh).
- **Embedding Model**: `nomic-embed-text` (Hỗ trợ linh hoạt từ 256 đến 768 chiều nhờ Matryoshka representation learning. Mặc định sử dụng 768).
- **Service Integration**: Sử dụng OpenAI SDK chuẩn để giao tiếp với cả OpenAI, Gemini (Cloud) và Ollama (Local) một cách linh hoạt.

## 4. Logic Xử lý Đặc biệt
- **Token Counting**:
  - Heuristic: `tokens = total_words * 1.3`.
  - Cách tính word: Dựa trên việc phân tách bằng khoảng trắng (whitespace splitting).
  - Mục đích: Ước lượng dung lượng context nhanh mà không cần thư viện nặng nề.
- **Cosine Similarity**:
  - Được tích hợp sẵn trong `sqlite-vec` cho các truy vấn `L2 Distance` hoặc `Cosine Similarity`.
  - Cho phép tìm kiếm bộ nhớ có nội dung tương đồng chỉ bằng 1 câu lệnh SQL.

## 5. Danh sách Dependency Chính
```bash
npm install fastify
npm install better-sqlite3
npm install sqlite-vec
npm install openai
npm install dotenv
npm install cors
npm install uuid
```

## 6. Environment Variables (`.env`)
- `PORT`: Cổng chạy server (Mặc định: 4500).
- `OLLAMA_BASE_URL`: URL API của Ollama (Mặc định: http://localhost:11434/v1).
- `CHAT_MODEL`: Tên model chat (Mặc định: gemma2:2b).
- `EMBEDDING_MODEL`: Tên model embedding (Mặc định: nomic-embed-text).
- `DB_PATH`: Đường dẫn file SQLite (Mặc định: ./data/memory_agent.db).
- `SYSTEM_PROMPT`: Nội dung hướng dẫn mặc định cho Agent (Trả lời bằng tiếng Việt).
