export const OWASP_CATEGORIES = [
  {
    code: 'A01',
    title: 'Broken Access Control',
    titleVi: 'Kiểm soát truy cập bị lỗi',
    severity: 'Critical',
    labMode: 'E-Commerce Sandbox (NovaTech Store)',
    startHref: '/shop',
    startLabel: 'Bắt đầu Lab (Vào NovaTech Store)',
    summary:
      'Ứng dụng không kiểm tra đúng quyền sở hữu hoặc vai trò của người dùng trước khi cho phép truy cập dữ liệu và chức năng nhạy cảm. Kẻ tấn công có thể thao túng ID đối tượng, gửi thêm trường đặc quyền hoặc giả mạo header để vượt qua cơ chế phân quyền.',
    impact:
      'Lộ thông tin riêng tư của khách hàng khác, chiếm quyền quản trị viên (Privilege Escalation), truy cập trái phép hệ thống giám sát nội bộ.',
    credentialsHint: 'Tài khoản khách hàng mẫu: alice / alice123 hoặc bob / bob123',
    objectives: [
      'IDOR: Đăng nhập tài khoản alice và khai thác endpoint đơn hàng (/shop/orders/[id]) để xem đơn hàng riêng tư của người dùng khác (#1003, #1004).',
      'Missing Function-Level Access Control: Truy cập thẳng bảng điều khiển quản trị (/shop/admin & /api/shop/admin/stats) bằng tài khoản khách hàng thường.',
      'Mass Assignment: Can thiệp request cập nhật hồ sơ (/api/shop/account/profile) để chèn thuộc tính role="admin" và tự nâng quyền.',
      'Header Spoofing: Giả mạo header X-Forwarded-For (10.0.0.1 hoặc localhost) để mở khóa endpoint giám sát nội bộ (/api/shop/internal/metrics).',
    ],
    link: 'https://owasp.org/Top10/A01_2021-Broken_Access_Control/',
  },
  {
    code: 'A02',
    title: 'Cryptographic Failures',
    titleVi: 'Lỗi liên quan đến mã hoá',
    severity: 'Critical',
    labMode: 'HTTP Console & Source Review',
    summary:
      'Dữ liệu nhạy cảm (mật khẩu, token phiên) được mã hoá hoặc băm bằng thuật toán yếu, secret dễ đoán, hoặc dùng chế độ mã hoá dòng (AES-CTR) với IV cố định và thiếu kiểm tra toàn vẹn (MAC).',
    impact:
      'Giải mã/đảo ngược token, bẻ khoá mật khẩu MD5 không salt, giả mạo chữ ký JWT và chỉnh sửa bản mã để chiếm quyền admin.',
    objectives: [
      'Giải mã token Base64 không mã hoá và sửa đổi vai trò để nâng quyền.',
      'Khai thác và bẻ khoá danh sách mật khẩu băm bằng MD5 không salt.',
      'Dò tìm JWT secret yếu và tự ký giả mạo JWT với quyền admin.',
      'Thực hiện tấn công Bit-Flipping trên AES-256-CTR (IV tĩnh, thiếu MAC) để đổi role=guest thành role=admin.',
    ],
    link: 'https://owasp.org/Top10/A02_2021-Cryptographic_Failures/',
  },
  {
    code: 'A03',
    title: 'Injection',
    titleVi: 'Chèn mã độc (Injection)',
    severity: 'Critical',
    labMode: 'HTTP Console & Source Review',
    summary:
      'Dữ liệu đầu vào không tin cậy được nối chuỗi trực tiếp vào câu truy vấn SQL hoặc lệnh hệ điều hành (shell) mà không sử dụng Prepared Statements hay kiểm lọc an toàn.',
    impact:
      'Vượt qua xác thực đăng nhập, trích xuất toàn bộ cơ sở dữ liệu (Union/Blind SQLi) và thực thi lệnh tùy ý trên máy chủ (RCE).',
    objectives: [
      'Khai thác SQL Injection cổ điển để bypass trang đăng nhập.',
      'Khai thác OS Command Injection trên tính năng Ping để đọc file flag trên server.',
      'Thực hiện UNION-based SQL Injection để rút dữ liệu từ bảng bí mật app_secrets.',
      'Thực hiện Blind Boolean SQL Injection để trích xuất bí mật từng ký tự.',
    ],
    link: 'https://owasp.org/Top10/A03_2021-Injection/',
  },
  {
    code: 'A04',
    title: 'Insecure Design',
    titleVi: 'Thiết kế không an toàn',
    severity: 'High',
    labMode: 'HTTP Console & Source Review',
    summary:
      'Lỗ hổng bắt nguồn từ sai sót trong thiết kế kiến trúc và quy trình nghiệp vụ — như tin tưởng giá tiền từ client, thiếu máy trạng thái thanh toán, hoặc không giới hạn số lần nhập OTP.',
    impact:
      'Mua sản phẩm giá 0đ, tạo số dư ảo bằng số lượng âm, bỏ qua bước thanh toán và chiếm tài khoản qua brute-force OTP.',
    objectives: [
      'Thay đổi giá sản phẩm trong request thanh toán để mua Pro License với giá 0đ.',
      'Dò mã OTP 4 chữ số trong luồng quên mật khẩu do thiếu rate limiting/lockout.',
      'Đặt mua số lượng âm để cộng ngược tiền vào số dư tài khoản.',
      'Bỏ qua bước ủy quyền thanh toán và gọi thẳng endpoint xác nhận đơn hàng.',
    ],
    link: 'https://owasp.org/Top10/A04_2021-Insecure_Design/',
  },
  {
    code: 'A05',
    title: 'Security Misconfiguration',
    titleVi: 'Cấu hình bảo mật sai',
    severity: 'High',
    labMode: 'HTTP Console & Source Review',
    summary:
      'Ứng dụng hoặc máy chủ web bị cấu hình thiếu an toàn: phục vụ cả tệp ẩn (.env/.git), bật debug trả về stack trace kèm biến môi trường, hoặc phản chiếu Origin tùy ý kèm credentials trong CORS.',
    impact:
      'Rò rỉ khóa bí mật, thông tin kết nối database và cho phép trang độc hại đọc dữ liệu người dùng xuyên nguồn (Cross-Origin).',
    objectives: [
      'Truy cập tệp nhạy cảm bị lộ (.env) qua cấu hình static file server sai.',
      'Kích hoạt lỗi trong Debug mode để đọc stack trace và biến môi trường bí mật.',
      'Khai thác cấu hình CORS phản chiếu Origin bất kỳ kèm Access-Control-Allow-Credentials.',
    ],
    link: 'https://owasp.org/Top10/A05_2021-Security_Misconfiguration/',
  },
  {
    code: 'A06',
    title: 'Vulnerable and Outdated Components',
    titleVi: 'Thành phần dễ tổn thương/lỗi thời',
    severity: 'Critical',
    labMode: 'HTTP Console & Source Review',
    summary:
      'Dự án sử dụng thư viện bên thứ ba đã lỗi thời và có lỗ hổng CVE công khai (như lodash@4.17.4) mà không cập nhật hoặc cách ly dữ liệu đầu vào.',
    impact:
      'Gây ô nhiễm nguyên mẫu toàn cục (Prototype Pollution) làm sai lệch logic phân quyền hoặc thực thi mã từ xa (RCE) qua Template Injection.',
    objectives: [
      'Nhận diện phiên bản thư viện lỗi thời và mã CVE tương ứng từ thông tin hệ thống.',
      'Khai thác Lodash _.template() (Server-Side Template Injection) để đạt RCE đọc file flag.',
      'Khai thác Prototype Pollution qua _.merge() với payload __proto__ để nâng quyền isAdmin.',
    ],
    link: 'https://owasp.org/Top10/A06_2021-Vulnerable_and_Outdated_Components/',
  },
  {
    code: 'A07',
    title: 'Identification and Authentication Failures',
    titleVi: 'Lỗi xác thực & định danh',
    severity: 'High',
    labMode: 'HTTP Console & Source Review',
    summary:
      'Cơ chế xác thực và quản lý phiên tồn tại điểm yếu như không khóa tài khoản khi đăng nhập sai nhiều lần, token đặt lại mật khẩu có thể dự đoán, hoặc không tạo mới Session ID sau khi đăng nhập.',
    impact:
      'Chiếm đoạt tài khoản người dùng qua brute-force, đặt lại mật khẩu trái phép hoặc chiếm phiên làm việc (Session Fixation).',
    objectives: [
      'Khai thác endpoint đăng nhập thiếu giới hạn tốc độ / khóa tài khoản để brute-force mật khẩu.',
      'Phân tích quy luật sinh token đặt lại mật khẩu dễ đoán để chiếm tài khoản.',
      'Thực hiện tấn công Session Fixation để chiếm phiên đăng nhập của nạn nhân.',
    ],
    link: 'https://owasp.org/Top10/A07_2021-Identification_and_Authentication_Failures/',
  },
  {
    code: 'A08',
    title: 'Software and Data Integrity Failures',
    titleVi: 'Lỗi toàn vẹn phần mềm & dữ liệu',
    severity: 'Critical',
    labMode: 'HTTP Console & Source Review',
    summary:
      'Ứng dụng tin tưởng và xử lý dữ liệu tuần tự hóa hoặc cấu hình từ phía client mà không kiểm tra chữ ký số / toàn vẹn, hoặc để lộ khóa ký HMAC phía client.',
    impact:
      'Thực thi mã từ xa (RCE) qua Insecure Deserialization (CVE-2017-5941) và giả mạo dữ liệu đã ký.',
    objectives: [
      'Khai thác Insecure Deserialization trên node-serialize@0.0.4 (CVE-2017-5941) để thực thi mã đọc flag.',
      'Chỉnh sửa dữ liệu blob không có chữ ký toàn vẹn để vượt qua kiểm tra.',
      'Phát hiện khóa HMAC bị lộ phía client và tự ký giả mạo payload hợp lệ.',
    ],
    link: 'https://owasp.org/Top10/A08_2021-Software_and_Data_Integrity_Failures/',
  },
  {
    code: 'A09',
    title: 'Security Logging and Monitoring Failures',
    titleVi: 'Thiếu ghi log & giám sát bảo mật',
    severity: 'Medium',
    labMode: 'HTTP Console & Source Review',
    summary:
      'Hệ thống không ghi nhận đầy đủ sự kiện bảo mật, không lọc ký tự xuống dòng khi ghi log (CRLF Log Injection), hoặc thiếu tương quan dữ liệu log để phát hiện xâm nhập kịp thời.',
    impact:
      'Kẻ tấn công xóa dấu vết, làm giả nhật ký hệ thống và duy trì truy cập trái phép trong thời gian dài mà không bị cảnh báo.',
    objectives: [
      'Phân tích nhật ký hệ thống để phát hiện hoạt động tấn công brute-force bất thường.',
      'Khai thác CRLF Log Injection để chèn dòng log giả mạo vào tệp nhật ký.',
      'Thực hiện phân loại sự cố (Incident Triage) bằng cách đối chiếu nhiều nguồn log để tìm nguyên nhân xâm nhập.',
    ],
    link: 'https://owasp.org/Top10/A09_2021-Security_Logging_and_Monitoring_Failures/',
  },
  {
    code: 'A10',
    title: 'Server-Side Request Forgery (SSRF)',
    titleVi: 'Giả mạo yêu cầu phía máy chủ (SSRF)',
    severity: 'Critical',
    labMode: 'Docker Internal Network Lab',
    summary:
      'Máy chủ chấp nhận URL từ phía người dùng và tự gửi yêu cầu HTTP ra ngoài mà không kiểm soát danh sách đích an toàn (allowlist), hoặc chỉ lọc bằng denylist chuỗi ký tự dễ bị vượt qua.',
    impact:
      'Truy cập các dịch vụ nội bộ bị cô lập trong mạng Docker (internal-service không mở port ra host), rò rỉ dữ liệu quản trị và metadata nội bộ.',
    objectives: [
      'Lợi dụng chức năng tải ảnh từ URL để gọi tới container internal-service:9090/secret trong mạng Docker nội bộ.',
      'Khai thác SSRF trỏ về endpoint quản trị localhost của chính máy chủ backend.',
      'Vượt qua bộ lọc SSRF denylist bằng biến thể địa chỉ loopback (0.0.0.0, 127.0.0.2).',
    ],
    link: 'https://owasp.org/Top10/A10_2021-Server-Side_Request_Forgery_%28SSRF%29/',
  },
];
