# Cera Day & Night · Website khách

Website công khai của Cera Day & Night tại Hưng Yên: giới thiệu không gian, ảnh thực tế, menu, sự kiện, đặt bàn, check-in, gọi món theo số bàn và hướng dẫn liên hệ. Đây là **trang khách tĩnh**, không chứa cơ sở dữ liệu, tài khoản hoặc chức năng quản trị POS.

[Mở website](https://infiniti-money.github.io/Bar-Lounge-Public/) · [Chỉ đường trên Google Maps](https://maps.app.goo.gl/kv8LRzvJqHKnKVfq5?g_st=ic)

![Không gian quầy bar Cera Day & Night, ảnh do chủ quán cung cấp](assets/cera-hero.avif)

## Mục lục

- [Đường dẫn chức năng](#đường-dẫn-chức-năng) · [Hướng dẫn cho khách](#hướng-dẫn-cho-khách)
- [Chạy và kiểm thử](#chạy-và-kiểm-thử) · [Kiến trúc và tích hợp](#kiến-trúc-và-tích-hợp)
- [Hình ảnh](#hình-ảnh) · [Phạm vi vận hành](#phạm-vi-vận-hành)

## Đường dẫn chức năng

Các đường dẫn là điểm neo trên cùng một trang, không phải API hoặc trang quản trị.

| Điểm vào | Nội dung | Điều kiện |
| --- | --- | --- |
| [Trang chủ](https://infiniti-money.github.io/Bar-Lounge-Public/#home) · [Giới thiệu](https://infiniti-money.github.io/Bar-Lounge-Public/#about) | Giới thiệu và nhận diện | Công khai |
| [Album](https://infiniti-money.github.io/Bar-Lounge-Public/#gallery) | Ảnh không gian, phóng to | Công khai |
| [Sự kiện](https://infiniti-money.github.io/Bar-Lounge-Public/#events) · [Menu](https://infiniti-money.github.io/Bar-Lounge-Public/#menu) | Xem nội dung và danh mục | Dữ liệu động phụ thuộc API |
| [Gọi món](https://infiniti-money.github.io/Bar-Lounge-Public/#order-form) | Gửi yêu cầu theo số bàn và theo dõi | Cần kết nối và quán đã bật nhận yêu cầu |
| [Đặt bàn](https://infiniti-money.github.io/Bar-Lounge-Public/#booking) · [Check-in](https://infiniti-money.github.io/Bar-Lounge-Public/#checkin) | Điền thông tin và gửi yêu cầu | Cần API; phải đợi nhân viên xác nhận |
| [Hướng dẫn](https://infiniti-money.github.io/Bar-Lounge-Public/#guide) · [Liên hệ](https://infiniti-money.github.io/Bar-Lounge-Public/#contact) | Hỗ trợ và chỉ đường | Không suy diễn địa chỉ dạng chữ hoặc giờ mở cửa |

## Hướng dẫn cho khách

1. Xem menu hoặc sự kiện. Nếu trang chưa kết nối được dữ liệu, dùng phương thức liên hệ được hiển thị; không coi menu trống là quán hết món.
2. Chọn **Đặt bàn**, **Check-in** hoặc **Gọi món**, điền thông tin cần thiết và gửi một lần. Trạng thái đã gửi không đồng nghĩa đã xác nhận hoặc thanh toán.
3. Muốn mở như ứng dụng: trên iPhone, Safari → **Chia sẻ → Thêm vào màn hình chính**; Android dùng **Cài ứng dụng** hoặc **Thêm vào màn hình chính** khi có. Khung giao diện có thể lưu ngoại tuyến; gửi yêu cầu vẫn cần kết nối.

## Chạy và kiểm thử

Không cần cài thư viện npm để chạy trang tĩnh. CI dùng Node.js 24 cho các bài kiểm; cần Python 3 để mở máy chủ cục bộ.

```sh
python3 -m http.server 8080 --bind 127.0.0.1
node --test tests/brand.test.mjs
```

Mở `http://127.0.0.1:8080/`. Bản mặc định không có API origin; không nhập thông tin thật khi chạy thử. [Workflow kiểm tra](.github/workflows/validate-brand.yml) kiểm tên thương hiệu, đường dẫn Maps, CSS và tệp ảnh; không chứng minh kết nối quán hoặc cài đặt PWA trên thiết bị thật.

## Kiến trúc và tích hợp

```mermaid
flowchart LR
    A["Khách / PWA"] --> S["GitHub Pages: HTML, CSS, JavaScript"]
    S -->|"nếu có cấu hình HTTPS"| W["API công khai /api/public/*"]
    W --> P["Đội vận hành xác nhận"]
```

| Tệp | Vai trò |
| --- | --- |
| [index.html](index.html) · [venue.css](venue.css) · [cera-theme.css](cera-theme.css) | Bố cục, thương hiệu đỏ–đen, kính mờ có phương án giảm chuyển động |
| [venue.js](venue.js) · [guest-utils.mjs](guest-utils.mjs) | Hiển thị menu, gửi yêu cầu và theo dõi |
| [config.js](config.js) | API origin công khai; không chứa secret, token quản trị hay dữ liệu khách |
| [guest.webmanifest](guest.webmanifest) · [guest-sw.js](guest-sw.js) | Cài PWA và cache tài nguyên tĩnh |
| [assets/](assets/) · [tests/](tests/) | Ảnh thương hiệu và bài kiểm |

Hợp đồng client: `GET /api/public/menu` đọc menu; `/api/public/request` gửi yêu cầu; `/api/public/status` theo dõi theo mã. Hệ thống vận hành kiểm cấu hình CORS và cờ nhận yêu cầu riêng, không mở API nhân viên hoặc đưa thông tin nội bộ lên GitHub Pages.

## Hình ảnh

| Không gian | Khu vực tiếp khách |
| --- | --- |
| ![Ảnh không gian Cera](assets/cera-gallery-02.avif) | ![Ảnh khu vực tiếp khách Cera](assets/cera-gallery-03.avif) |

Ảnh trên là ảnh không gian thực đã dùng trên website. Ảnh bên dưới là **giao diện trang chủ** chụp bằng Chromium từ nguồn `68469b4` trên localhost, ở chế độ giới thiệu, không cấu hình API.

| Desktop 1440 × 900 | Điện thoại 390 × 844 (viewport mô phỏng) |
| --- | --- |
| ![Trang chủ QA trên desktop](docs/screenshots/qa-desktop.jpg) | ![Trang chủ QA trên khung điện thoại](docs/screenshots/qa-mobile.jpg) |

Còn thiếu ảnh menu, biểu mẫu, tablet và nghiệm thu Safari trên iPhone thật.

## Phạm vi vận hành

- Khi thiếu API origin hoặc tính năng phía máy chủ tắt, không coi biểu mẫu đã kết nối. Không dùng kho tĩnh để lưu hồ sơ khách, đơn hàng hay tài khoản nhân viên.
- Nội dung có Maps do chủ quán cung cấp. Địa chỉ dạng chữ, giờ và thông tin liên hệ cần xác nhận trước khi bổ sung.
- Thử nhận yêu cầu, kiểm chạy ngoại tuyến và kiểm trên thiết bị thật là các bước riêng. Báo lỗi kèm URL, trình duyệt, bước tái hiện và ảnh không chứa dữ liệu cá nhân.
