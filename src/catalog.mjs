export const models = [
  { slug: "exciter-150", name: "Exciter 150", maker: "Yamaha" },
  { slug: "exciter-155", name: "Exciter 155", maker: "Yamaha" },
  { slug: "wave-110", name: "Wave 110", maker: "Honda" },
  { slug: "air-blade-160", name: "Air Blade 160", maker: "Honda" },
  { slug: "winner-x-150", name: "Winner X 150", maker: "Honda" },
  { slug: "winner-150", name: "Winner 150", maker: "Honda" },
  { slug: "vario-125", name: "Vario 125", maker: "Honda" }
];

export const styles = [
  { color: "Đỏ đen", detail: "Sọc đỏ kết hợp nền đen, tạo điểm nhấn theo phong cách đường đua." },
  { color: "Xanh bạc", detail: "Mảng xanh dương và đường nét ánh bạc chạy dọc dàn áo." },
  { color: "Vàng đen", detail: "Họa tiết vàng trên nền tối, nhấn vào các đường hình học." },
  { color: "Trắng xanh ngọc", detail: "Nền trắng phối xanh ngọc với đường cong mềm trên dàn áo." },
  { color: "Cam thể thao", detail: "Sắc cam nổi bật kết hợp các mảng đen theo phong cách thể thao." },
  { color: "Tím ánh bạc", detail: "Phối tím và ánh bạc cho hiệu ứng đổi sắc theo góc nhìn." },
  { color: "Xanh chanh", detail: "Điểm nhấn xanh chanh trên nền tối với các dải sọc sắc nét." },
  { color: "Trắng đen", detail: "Đường sọc trắng đen gọn gàng cho phong cách tối giản." }
];

export const number = (index) => String(index + 1).padStart(2, "0");
export const productSlug = (model, index) => model.slug + "-" + number(index);
export const imagePath = (model, index) => "assets/products/" + model.slug + "/" + number(index) + ".jpg";
