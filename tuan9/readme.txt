Backend 
- Giới hạn phân trang: chuẩn hóa `page` và `limit`.
	+ `page`: chuyển về số nguyên, nếu thiếu hoặc < 1 => đặt thành 1.
	+ `limit`: chuyển về số nguyên, nếu thiếu hoặc <= 0 => đặt mặc định 5, và giới hạn tối đa (ví dụ `MAX_LIMIT = 50`).
- Tìm kiếm: chuẩn hóa chuỗi tìm kiếm.: `search`: `trim()` trước khi đưa vào bộ lọc `$regex`.
- Truy vấn song song: dùng `Promise.all` cho danh sách và tổng số bản ghi: `const [users, total] = await Promise.all([User.find(filter).skip(skip).limit(limit), User.countDocuments(filter)]);`
- Chuẩn hóa đầu vào khi tạo mới:
	+ `name, email, phone, address`: `trim()`; `email` thêm `toLowerCase()`.
	+ `age`: ép về số nguyên bằng `Math.trunc(Number(age))` nếu hợp lệ.
	+ Xử lý lỗi trùng email (`error.code === 11000`) và lỗi xác thực (`ValidationError`) trả về 400.
- Cập nhật từng phần:
	+ Chỉ đưa các trường được truyền hợp lệ vào payload: dùng `$set` và bỏ qua `undefined/null`.
	+ Trả về 400 nếu không có trường hợp lệ để cập nhật.
- Xóa theo ID hợp lệ: Kiểm tra `mongoose.Types.ObjectId.isValid(id)` trước khi xóa; trả về 400 nếu ID không hợp lệ, 404 nếu không tìm thấy.
- Trả lỗi có thông tin:
	+ Với 400: kèm `message` và danh sách `errors` (nếu có).
	+ Với 500: kèm `message` tổng quát + `error` chi tiết.

Frontend 
- Số thứ tự liên tục theo trang: Trong bảng, tính `STT` = `(page - 1) * limit + index + 1`.
- Chuẩn hóa dữ liệu trước khi gửi Backend:
	+ Tìm kiếm: `trim()` và `encodeURIComponent` khi gọi API.
	+ Form `UserModal`: `trim()` mọi chuỗi; `age` chuyển sang `Number`, bỏ qua (undefined) nếu để trống.
- Reset trang khi đổi `limit`: Khi `onLimitChange`, đặt `setLimit(val); setPage(1);`.
- Xử lý lỗi chi tiết khi gọi API: Kiểm tra `response.ok`; nếu sai, hiển thị `status`, `statusText` và `message/errors` từ server.
- Sửa endpoint xóa: Dùng `http://localhost:3000/api/users/:id` để đồng bộ với Backend.

