# Website landing page THE SHOLI

Landing page thu lead cho tổ hợp phố thương mại the Sholi: 11 khu vực nội dung, form đăng ký có backend, trang cảm ơn, và tracking cho Meta, TikTok, Google.

## 1. Cấu trúc thư mục

```
public/                      Website (HTML/CSS/JS thuần, ảnh WebP đã tối ưu)
  index.html                 Landing page (Hero → Câu chuyện → Dấu ấn → Vị trí → Thương mại → Kiến trúc → Mặt bằng → Giá trị → Form → Footer)
  cam-on.html                Trang cảm ơn (/cam-on) – nơi ghi nhận sự kiện Lead
  chinh-sach-bao-mat.html    Chính sách bảo mật (CÒN CHỖ TÔ VÀNG CẦN ĐIỀN)
  dieu-khoan-su-dung.html    Điều khoản sử dụng
  assets/js/config.js        ★ FILE CẤU HÌNH: hotline, Zalo, giá, mã tracking
api/lead.js                  API nhận form khi chạy trên Vercel
lib/lead-core.js             Xử lý lead: kiểm tra, chống spam, lưu, gửi CAPI
server.js                    Chạy website + API trên máy hoặc VPS (không cần cài thư viện)
integrations/google-apps-script.gs   Nhận lead vào Google Sheets + email báo lead
.env.example                 Danh sách biến môi trường phía server
scripts/build-images.mjs     Script tạo lại ảnh WebP từ thư mục tư liệu (cần sharp)
```

Về công nghệ: website dùng HTML/CSS/JavaScript thuần thay vì Next.js. Lý do là trang tải nhanh nhất có thể (không có framework, khoảng 50 KB HTML và 40 KB CSS), không cần bước build, và triển khai được ở bất kỳ đâu. Phần backend chạy trên Vercel (serverless) hoặc Node.js trên VPS. Nếu sau này cần mở rộng thành website nhiều trang, có thể chuyển sang Next.js; toàn bộ nội dung, CSS và logic xử lý lead dùng lại được.

## 2. Chạy thử trên máy

Cần Node.js 18 trở lên.

```
node server.js
```

Mở http://localhost:3000. Khi chưa cấu hình gì, lead được ghi vào `data/leads.jsonl`.

## 3. Triển khai lên Vercel (khuyến nghị)

1. Đẩy thư mục này lên một repository GitHub, hoặc dùng `npx vercel` trong thư mục.
2. Trên Vercel: New Project → chọn repository → Framework Preset: **Other**, không cần Build Command. `vercel.json` đã khai báo thư mục `public`.
3. Settings → Environment Variables: nhập các biến trong `.env.example`. Tối thiểu cần `SHEETS_WEBHOOK_URL`, `SHEETS_SECRET` và `ALLOWED_ORIGINS`.
4. Settings → Domains: thêm `thesholi.vn` và `www.thesholi.vn`, rồi trỏ DNS theo hướng dẫn của Vercel.

Trên Vercel, website **bắt buộc** phải có ít nhất một kênh lưu lead (Google Sheets hoặc CRM). Nếu chưa có, form sẽ báo lỗi chứ không "nuốt" lead.

## 4. Lưu lead vào Google Sheets và nhận email

Làm theo hướng dẫn ở đầu file `integrations/google-apps-script.gs` (khoảng 5 phút):

- Mỗi lead là một dòng, gồm thông tin khách, nhu cầu, toàn bộ UTM, click id (gclid, fbclid, ttclid) và bằng chứng đồng ý.
- Ba cột **Trạng thái / Chất lượng lead / Ghi chú** để sales cập nhật. Đây là cơ sở để đo chất lượng lead theo từng nguồn và chiến dịch quảng cáo, và để tải ngược chuyển đổi (offline conversion) lên Google Ads hoặc Meta.
- Email báo lead mới gửi qua Gmail của tài khoản cài Apps Script.

CRM: điền `CRM_WEBHOOK_URL`. Lead được gửi dạng JSON song song với Google Sheets.

## 5. Tracking quảng cáo

Điền mã vào `public/assets/js/config.js`:

| Mục | Ví dụ |
|---|---|
| `gtmId` | GTM-XXXXXXX |
| `ga4Id` | G-XXXXXXXXXX |
| `metaPixelId` | 1234567890 |
| `tiktokPixelId` | CXXXXXXXXXXXX |

Đặt `loadPixelsDirectly: false` nếu muốn quản lý toàn bộ pixel trong GTM. Khi đó website chỉ đẩy sự kiện vào `dataLayer`.

**Sự kiện và tên tương ứng trên từng nền tảng**

| Website / dataLayer | GA4 | Meta | TikTok |
|---|---|---|---|
| PageView | page_view | PageView | page |
| ViewContent (khu vực vị trí, kiến trúc, mặt bằng…) | view_content | ViewContent | ViewContent |
| ScrollDepth 25/50/75/90 | scroll_depth | ScrollDepth (custom) | – |
| ClickCTA | click_cta | ClickCTA (custom) | ClickButton |
| FormStart | form_start | FormStart (custom) | – |
| FormSubmit (bấm gửi) | form_submit | FormSubmit (custom) | – |
| **Lead** (chỉ khi server đã lưu thành công) | generate_lead | **Lead** | SubmitForm |
| ClickPhone | click_phone | Contact | Contact |
| ClickZalo | click_zalo | ClickZalo (custom) | ClickButton |

- **Lead** được bắn trên trang `/cam-on`, đúng một lần, và chỉ sau khi API trả về đã lưu thành công. Lead trùng (cùng số điện thoại trong 10 phút) và lead spam không được tính.
- **Meta Conversions API / TikTok Events API**: điền `META_PIXEL_ID`, `META_ACCESS_TOKEN`, `TIKTOK_PIXEL_ID`, `TIKTOK_ACCESS_TOKEN` trên server. Sự kiện phía server dùng chung `event_id` với pixel để Meta và TikTok tự loại trùng. Số điện thoại và email được mã hóa SHA-256 trước khi gửi.
- **UTM**: website lưu utm_source, utm_medium, utm_campaign, utm_content, utm_term (lần chạm đầu và lần chạm cuối), cùng gclid, fbclid, ttclid, và gửi kèm form.
- **Đồng ý cookie**: Meta và TikTok Pixel chỉ chạy sau khi khách bấm "Chấp nhận". Google chạy theo Consent Mode v2. CAPI phía server cũng chỉ gửi khi khách đã đồng ý.

Quảng cáo Meta: chọn danh mục đặc biệt **Housing** khi tạo chiến dịch. Đích đến nên là `https://thesholi.vn/?utm_source=facebook&utm_medium=paid_social&utm_campaign={{campaign.name}}&utm_content={{ad.name}}`.

## 6. Chống spam và bảo mật

- Trường ẩn (honeypot), chặn form điền quá nhanh (dưới 2,5 giây), giới hạn 6 lần gửi mỗi 10 phút cho một IP, chặn domain lạ qua `ALLOWED_ORIGINS`.
- Kiểm tra số điện thoại Việt Nam: di động 10 số đầu 03/05/07/08/09, cố định 11 số đầu 02; tự đổi +84 thành 0.
- Chặn chèn công thức khi mở dữ liệu bằng Google Sheets.
- Lưu bằng chứng đồng ý: thời gian, phiên bản điều khoản, IP, trình duyệt.
- Có thể bật Cloudflare Turnstile bằng biến `TURNSTILE_SECRET` (cần thêm widget vào form).

## 7. Nội dung: nguồn và những chỗ cần xác nhận

Nội dung lấy từ brochure (BRO 26/03/2024), tài liệu tổng quan (TQ) và ảnh trong thư mục `TAI-LIEU-SHOLI`. Mặt bằng tầng và mẫu nhà được trích nguyên bản, không vẽ lại.

**Cần xác nhận trước khi chạy quảng cáo**

- [ ] Giá "Từ 12,3 tỷ" ở hero (sửa hoặc để trống `priceFrom` trong config.js).
- [ ] Câu pháp lý "Sổ hồng từng căn" (`legalText`).
- [ ] Tên chủ đầu tư và đơn vị phân phối (`developerName`, `distributorName`). Hiện chỉ hiển thị DKRA Consulting và các đối tác có trong brochure.
- [ ] Thời gian di chuyển ở mục Vị trí, lấy theo brochure trang 26–27.
- [ ] Zalo: đang dùng `https://zalo.me/0917602088`. Đổi sang Zalo OA nếu có.
- [ ] Chính sách bảo mật: điền các chỗ tô vàng (pháp nhân, email liên hệ, thời gian lưu trữ) và nhờ pháp chế duyệt.
- [ ] Theo Luật Kinh doanh BĐS 2023, cân nhắc bổ sung trang "Thông tin pháp lý dự án" (văn bản đủ điều kiện kinh doanh) trước khi quảng cáo.

**Không đưa lên website** (theo yêu cầu): chính sách bán hàng chi tiết, cam kết lợi nhuận hoặc doanh thu, tiện ích không có trong hồ sơ.

## 8. Font chữ

Website dùng Lora (tiêu đề) và Inter (nội dung), cả hai là font miễn phí (SIL Open Font License), hỗ trợ đầy đủ tiếng Việt và tự host. Font thương hiệu Saol trong bộ standee là font thương mại. Nếu DKRA có giấy phép web cho Saol, có thể thay vào biến `--serif` trong `main.css`.

## 9. Tiêu đề theo góc quảng cáo (message match) và A/B test

Thêm `angle` vào link quảng cáo để tiêu đề hero khớp nội dung mẫu quảng cáo:

| Góc | Link đích | Tiêu đề hiển thị |
|---|---|---|
| Kinh doanh | `https://thesholi.vn/?angle=kinh-doanh&utm_source=facebook&utm_medium=paid_social&utm_campaign=...` | Mặt tiền kinh doanh / Tầng trên an cư |
| Đầu tư | `?angle=dau-tu` | Tài sản thương mại / Giới hạn 90 căn |
| An cư | `?angle=an-cu` | Ở rộng 6 tầng / Kinh doanh tại gia |
| Pháp lý | `?angle=phap-ly` | Sổ riêng từng căn / An tâm sở hữu |
| Chính sách | `?angle=chinh-sach` | Nhận nhà sớm / Thanh toán linh hoạt |

Cũng có thể đặt góc ở đầu `utm_content`, ví dụ `utm_content=kinh-doanh_video01`. Nội dung từng góc sửa trong `ANGLES` ở `public/assets/js/main.js`.

Khi link không có góc, website tự chia 50/50 hai tiêu đề: **a** "Mở giao thương / Sống thịnh vượng" và **b** "Nhà phố thương mại / Hai mặt tiền đường" (ép bằng `?v=a` hoặc `?v=b`). Mỗi lead lưu cột **Góc quảng cáo** và **Biến thể A/B** trong Google Sheet để so sánh tỷ lệ chuyển đổi.

**Chính sách bán hàng**: website chỉ giới thiệu các phương án (nhận nhà sớm, thanh toán nhanh có chiết khấu, vay VietinBank), không hiển thị con số. Tỷ lệ thanh toán, mức chiết khấu và điều kiện vay do chuyên viên gửi sau khi khách để lại số điện thoại.
