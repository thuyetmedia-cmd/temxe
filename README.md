# Mana Decal

Website tem xe máy gồm 7 dòng xe và 58 mẫu minh họa.

## Chạy trên máy

    node src/build.mjs
    node src/verify.mjs
    node src/serve.mjs

Mở http://localhost:8000.

## Tùy chỉnh

- Tên dòng xe và phối màu nằm trong src/catalog.mjs.
- Ảnh mẫu nằm trong dist/assets/products/{dong-xe}/; Exciter 150 dùng PNG, các dòng còn lại dùng JPG.
- Logo, ảnh thương hiệu và mã QR nằm trong dist/assets.
- Nội dung trang được tạo bởi src/build.mjs và src/shell.html. Sau khi sửa, chạy lại lệnh build và verify.
- Giao diện dùng dist/style.css, dist/catalog.css và dist/brand.css.
- Bìa trang chủ dùng ảnh dist/assets/mana-cover-v2.webp. Giao diện bìa và hộp QR nằm trong dist/poster.css.
- Số điện thoại và đường dẫn Zalo được khai báo trong src/shell.html, src/hero.html và src/build.mjs.
- Địa chỉ chuẩn và sitemap dùng biến base trong src/build.mjs.

Nút Mua file, Mua tem và Chat Zalo mở hộp mã QR. Khách có thể quét mã hoặc chọn mở Zalo trên thiết bị hiện tại.

Thư mục dist chứa website tĩnh. .openai/hosting.json chứa cấu hình triển khai Sites.

