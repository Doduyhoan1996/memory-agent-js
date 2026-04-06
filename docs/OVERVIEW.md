# Overview - Memory-Agent-JS

## 1. Giới thiệu Dự án
**Memory-Agent-JS** là một trợ lý ảo (AI Agent) chạy local, được thiết kế để có "trí nhớ dài hạn" thông qua cơ chế tự động tóm tắt nội dung hội thoại và lưu trữ dưới dạng Vector. Hệ thống có khả năng tự học từ các cuộc hội thoại cũ để cung cấp câu trả lời thông minh và phù hợp hơn với người dùng theo thời gian.

## 2. Kiến trúc Bộ nhớ 2 Tầng (2-Tier Memory)

Hệ thống quản lý trí nhớ thông qua hai cấp độ chính:

### Tier 1: Working Memory (Bộ nhớ ngắn hạn)
- **Lưu trữ**: Toàn bộ lịch sử tin nhắn của phiên làm việc (Session) hiện tại.
- **Micro Summary**: Cứ mỗi 8-12 tin nhắn, hệ thống sẽ tự động gọi LLM để rút trích các ý chính của đoạn hội thoại đó và lưu vào Database.
- **Context Compression**: Nếu dung lượng hội thoại vượt quá 75% cửa sổ ngữ cảnh (10k-16k tokens), hệ thống sẽ nén toàn bộ thành một bản tóm tắt duy nhất để giải phóng không gian mà không làm mất ý chính.

### Tier 2: Semantic Memory (Bộ nhớ dài hạn)
- **Lưu trữ**: Các bản tóm tắt quan trọng, các sự kiện hoặc thông tin về người dùng đã được định danh.
- **Search**: Sử dụng Semantic Search (Vector Search) để tìm kiếm các kỷ niệm liên quan dựa trên ngữ cảnh câu hỏi hiện tại.
- **Triggers**: 
  - Kết thúc Session.
  - LLM phát hiện thông tin quan trọng (Importance Detection).
  - Người dùng chủ động yêu cầu lưu giữ.

## 3. Luồng xử lý dữ liệu (Workflow)

1. **Input**: User gửi tin nhắn đến REST API.
2. **Context Retrieval**:
   - Hệ thống chuyển câu hỏi hiện tại + vài tin nhắn gần nhất thành Vector.
   - Tìm kiếm trong SQLite (dùng `sqlite-vec`) các memories liên quan nhất.
3. **Prompt Assembly**:
   - Gộp Memory tìm được + Lịch sử tin nhắn gần đây + Câu hỏi mới vào Prompt.
4. **Generation**: Gửi đến LLM (ví dụ: Gemma 2b qua Ollama).
5. **Memory Update**:
   - Cập nhật số lượng message để kiểm tra Micro Summary.
   - Kiểm tra Token Usage thông qua heuristic `words * 1.3`.
   - Lưu trữ phản hồi của AI vào DB.
6. **Output**: Trả về kết quả cho người dùng.

---
> [!TIP]
> Hệ thống được thiết kế để có thể dễ dàng mở rộng thành một **RAG Agent** (Retrieval-Augmented Generation) bằng cách nạp thêm các tài liệu bên ngoài vào bảng Vector hiện có.
