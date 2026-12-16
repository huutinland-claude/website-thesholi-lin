/* =========================================================
   CẤU HÌNH WEBSITE THE SHOLI – người quản trị chỉ cần sửa file này.
   Để trống ("") mục nào thì website tự ẩn mục đó.
   ========================================================= */
window.SHOLI_CONFIG = {
  // ---- Liên hệ ----
  hotline: '0909 126 821',               // hiển thị
  email: 'lin.nhaviet@gmail.com',
  hotlineTel: '+84909126821',            // dùng cho nút gọi
  zaloUrl: 'https://zalo.me/0909126821', // link Zalo cá nhân hoặc Zalo OA
  messengerUrl: '', // link Messenger (m.me mở thẳng app trên điện thoại)

  // ---- Popup khi khách sắp rời trang (chỉ trên máy tính, tối đa 1 lần/phiên) ----
  exitIntent: false,

  // ---- Thông tin bán hàng (CHỈ điền khi đã được xác nhận) ----
  priceFrom: 'Từ 12,3 tỷ',               // để "" nếu không muốn hiển thị giá trên hero
  legalText: 'Sổ hồng từng căn – theo thông tin brochure dự án.',
  developerName: '',                     // Chủ đầu tư – điền khi được xác minh
  distributorName: '',                   // Đơn vị phân phối – điền khi được xác minh

  // ---- Form ----
  apiEndpoint: '/api/lead',
  thankYouUrl: '/cam-on',
  formVersion: 'lp-2026-11',

  // ---- Tracking quảng cáo (để trống mục chưa dùng) ----
  gtmId: '',            // ví dụ 'GTM-XXXXXXX'
  ga4Id: '',            // ví dụ 'G-XXXXXXXXXX' (bỏ trống nếu GA4 đã cài qua GTM)
  metaPixelId: '',      // ví dụ '123456789012345'
  tiktokPixelId: '',    // ví dụ 'CXXXXXXXXXXXXXXXXXXX'
  // true: website tự nạp Meta Pixel / TikTok Pixel / GA4.
  // false: chỉ đẩy sự kiện vào dataLayer để GTM tự xử lý (tránh trùng sự kiện).
  loadPixelsDirectly: true,
  // Hiện banner xin đồng ý cookie trước khi bật pixel quảng cáo.
  requireConsent: true,
};
