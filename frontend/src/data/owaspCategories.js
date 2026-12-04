export const OWASP_CATEGORIES = [
  {
    code: 'A01',
    title: 'Broken Access Control',
    titleVi: 'Kiểm soát truy cập bị lỗi',
    summary:
      'Ứng dụng không kiểm tra đúng quyền của người dùng trước khi cho phép truy cập dữ liệu hoặc chức năng — vd IDOR (đổi ID để xem dữ liệu người khác), hoặc thiếu kiểm tra role khi vào trang quản trị.',
    link: 'https://owasp.org/Top10/A01_2021-Broken_Access_Control/',
  },
  {
    code: 'A02',
    title: 'Cryptographic Failures',
    titleVi: 'Lỗi liên quan đến mã hoá',
    summary:
      'Dữ liệu nhạy cảm (mật khẩu, token) được lưu trữ hoặc truyền đi mà không được bảo vệ đúng cách — vd hash yếu không salt (MD5), JWT ký bằng secret dễ đoán, hoặc truyền dữ liệu nhạy cảm không mã hoá.',
    link: 'https://owasp.org/Top10/A02_2021-Cryptographic_Failures/',
  },
  {
    code: 'A03',
    title: 'Injection',
    titleVi: 'Chèn mã độc (Injection)',
    summary:
      'Dữ liệu đầu vào không tin cậy được đưa thẳng vào một trình thông dịch (SQL, shell, ...) khiến kẻ tấn công có thể thay đổi logic câu lệnh — vd SQL Injection để bypass đăng nhập, Command Injection để thực thi lệnh hệ thống.',
    link: 'https://owasp.org/Top10/A03_2021-Injection/',
  },
  {
    code: 'A04',
    title: 'Insecure Design',
    titleVi: 'Thiết kế không an toàn',
    summary:
      'Lỗ hổng nằm ngay trong thiết kế/luồng nghiệp vụ, không phải một lỗi code đơn thuần — vd luồng quên mật khẩu dùng OTP 4 số không giới hạn số lần thử, hoặc cho phép mua hàng với số lượng âm.',
    link: 'https://owasp.org/Top10/A04_2021-Insecure_Design/',
  },
  {
    code: 'A05',
    title: 'Security Misconfiguration',
    titleVi: 'Cấu hình bảo mật sai',
    summary:
      'Hệ thống bị cấu hình sai, để lộ thông tin không nên công khai — vd bật debug mode lộ stack trace, để lộ file `.env`/`.git` qua HTTP do cấu hình static file sai.',
    link: 'https://owasp.org/Top10/A05_2021-Security_Misconfiguration/',
  },
  {
    code: 'A06',
    title: 'Vulnerable and Outdated Components',
    titleVi: 'Thành phần dễ tổn thương/lỗi thời',
    summary:
      'Dùng thư viện/framework có lỗ hổng công khai (CVE) đã biết mà không cập nhật — kẻ tấn công chỉ cần tra CVE và áp dụng exploit có sẵn.',
    link: 'https://owasp.org/Top10/A06_2021-Vulnerable_and_Outdated_Components/',
  },
  {
    code: 'A07',
    title: 'Identification and Authentication Failures',
    titleVi: 'Lỗi xác thực & định danh',
    summary:
      'Cơ chế đăng nhập/quản lý phiên có lỗ hổng — vd không khoá tài khoản sau nhiều lần đăng nhập sai (brute force), session không hết hạn, hoặc session fixation.',
    link: 'https://owasp.org/Top10/A07_2021-Identification_and_Authentication_Failures/',
  },
  {
    code: 'A08',
    title: 'Software and Data Integrity Failures',
    titleVi: 'Lỗi toàn vẹn phần mềm & dữ liệu',
    summary:
      'Ứng dụng tin tưởng dữ liệu/code mà không kiểm tra tính toàn vẹn — vd deserialize object nhận từ client mà không xác minh, dẫn tới thực thi mã tuỳ ý (RCE).',
    link: 'https://owasp.org/Top10/A08_2021-Software_and_Data_Integrity_Failures/',
  },
  {
    code: 'A09',
    title: 'Security Logging and Monitoring Failures',
    titleVi: 'Thiếu ghi log & giám sát bảo mật',
    summary:
      'Không có đủ log/cảnh báo để phát hiện tấn công đang diễn ra (vd brute force, injection) — khiến kẻ tấn công có thể hoạt động lâu dài mà không bị phát hiện.',
    link: 'https://owasp.org/Top10/A09_2021-Security_Logging_and_Monitoring_Failures/',
  },
  {
    code: 'A10',
    title: 'Server-Side Request Forgery (SSRF)',
    titleVi: 'Giả mạo yêu cầu phía máy chủ (SSRF)',
    summary:
      'Server bị lừa gửi request tới một địa chỉ do kẻ tấn công chọn — thường dùng để với tới các dịch vụ nội bộ không public ra ngoài (vd metadata service, service nội bộ trong docker network).',
    link: 'https://owasp.org/Top10/A10_2021-Server-Side_Request_Forgery_%28SSRF%29/',
  },
];
