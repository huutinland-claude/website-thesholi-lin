// Tạo ảnh WebP nhiều kích thước cho landing page từ thư mục tư liệu gốc.
// Chạy: node scripts/build-images.mjs <thư-mục-TAI-LIEU-SHOLI> <thư-mục-ảnh-phụ>
// Cần: npm i sharp (chỉ dùng khi build ảnh, website không cần sharp).
import sharp from 'sharp';
import path from 'node:path';
import fs from 'node:fs';

const SRC = process.argv[2];          // .../TAI-LIEU-SHOLI
const EXTRA = process.argv[3];        // ảnh trích từ brochure (logo, mặt bằng tầng, lifestyle)
const OUT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../public/assets/img');
fs.mkdirSync(OUT, { recursive: true });

const S = (p) => path.join(SRC, p);
const E = (p) => path.join(EXTRA, p);

// [tên đầu ra, file nguồn, các chiều rộng, tùy chọn]
const jobs = [
  ['hero', S('12_phoi-canh/1_tong-the/PC-TT_tong-the-ban-dem.jpg'), [960, 1440, 1920, 2560], { q: 62, crop: { left: 0, top: 230, width: 2500, height: 1437 } }], // cắt bỏ logo in sẵn góc trên ảnh,
  ['hero-m', S('12_phoi-canh/1_tong-the/PC-TT_tong-the-ban-dem.jpg'), [640, 900], { q: 60, crop: { left: 560, top: 0, width: 1300, height: 1667 } }],
  ['aerial-day', S('12_phoi-canh/1_tong-the/PC-TT_tong-the-ban-ngay-2.jpg'), [800, 1280, 1920], {}],
  ['aerial-day-1', S('12_phoi-canh/1_tong-the/PC-TT_tong-the-ban-ngay-1.jpg'), [800, 1280, 1920], {}],
  ['balcony', S('12_phoi-canh/2_du-an/PC-DA_ban-cong.jpg'), [800, 1400], {}],
  ['street-front', S('12_phoi-canh/2_du-an/PC-DA_day-pho-mat-tien.jpg'), [800, 1400, 2000], {}],
  ['rooftop-garden', S('12_phoi-canh/2_du-an/PC-DA_duong-pho-ban-ngay-1.jpg'), [800, 1400], {}],
  ['rooftop-pergola', S('12_phoi-canh/2_du-an/PC-DA_duong-pho-ban-ngay-2.jpg'), [800, 1400], {}],
  ['facade', S('12_phoi-canh/2_du-an/PC-DA_mat-dung.jpg'), [800, 1400], {}],
  ['street-cafe', S('12_phoi-canh/2_du-an/PC-DA_tuyen-pho-xeo-1.jpg'), [800, 1400, 2000], {}],
  ['street-green', S('12_phoi-canh/2_du-an/PC-DA_tuyen-pho-xeo-2.jpg'), [800, 1400, 2000], {}],
  ['int-cafe-1', S('12_phoi-canh/3_noi-that-M1-A08/tang-1/NT_t1-cafe-v01.jpg'), [800, 1400], {}],
  ['int-cafe-3', S('12_phoi-canh/3_noi-that-M1-A08/tang-1/NT_t1-cafe-v03.jpg'), [800, 1400], {}],
  ['int-cafe-5', S('12_phoi-canh/3_noi-that-M1-A08/tang-1/NT_t1-cafe-v05.jpg'), [800, 1400], {}],
  ['int-mezz', S('12_phoi-canh/3_noi-that-M1-A08/tang-lung/NT_t-lung-cafe-v01.jpg'), [800, 1400], {}],
  ['int-living', S('12_phoi-canh/3_noi-that-M1-A08/tang-2/NT_t2-khach-bep-v01.jpg'), [800, 1400], {}],
  ['int-living-2', S('12_phoi-canh/3_noi-that-M1-A08/tang-2/NT_t2-khach-bep-v03.jpg'), [800, 1400], {}],
  ['int-bed', S('12_phoi-canh/3_noi-that-M1-A08/tang-3/NT_t3-p-ngu-1-v01.jpg'), [800, 1400], {}],
  ['int-master', S('12_phoi-canh/3_noi-that-M1-A08/tang-4/NT_t4-p-ngu-master-v01.jpg'), [800, 1400], {}],
  ['int-family', S('12_phoi-canh/3_noi-that-M1-A08/tang-4/NT_t4-p-sinh-hoat-chung-v01.jpg'), [800, 1400], {}],
  ['int-roof-1', S('12_phoi-canh/3_noi-that-M1-A08/san-thuong/NT_san-thuong-outdoor-v01.jpg'), [800, 1400], {}],
  ['int-roof-2', S('12_phoi-canh/3_noi-that-M1-A08/san-thuong/NT_san-thuong-outdoor-v02.jpg'), [800, 1400], {}],
  ...['M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8'].map((m) => [`model-${m.toLowerCase()}`, S(`13_mau-nha/MN_${m}.jpg`), [600, 1400], { q: 80 }]),
  ['model-5da', S('13_mau-nha/MN_5DA.jpg'), [600, 1200], { q: 80 }],
  ['model-collections', S('13_mau-nha/MN_anh-bo-sung.jpg'), [600, 1200], { q: 80 }],
  ['mb-2d', S('02_mat-bang/MB-2D_mat-bang-tong-the.jpg'), [960, 1600, 3000], { q: 80 }],
  ['mb-3d', S('02_mat-bang/MB-3D_mat-bang-tong-the-la-ban_2024-03-22.jpg'), [960, 1600, 3000], { q: 80 }],
  ['mb-models', S('02_mat-bang/MB-MN_dinh-vi-mau-nha.jpg'), [960, 1600, 3000], { q: 80 }],
  ['real-01', S('05_anh-thuc-te/TT-01_anh-thuc-te.jpg'), [800, 1400], {}],
  ['real-02', S('05_anh-thuc-te/TT-02_anh-thuc-te.jpg'), [800, 1400], {}],
  ['real-04', S('05_anh-thuc-te/TT-04_anh-thuc-te.jpg'), [800, 1400], {}],
  ['real-14', S('05_anh-thuc-te/TT-14_anh-thuc-te.jpg'), [800, 1400], {}],
  ['real-20', S('05_anh-thuc-te/TT-20_anh-thuc-te.jpg'), [800, 1400], {}],
  ['real-29', S('05_anh-thuc-te/TT-29_anh-thuc-te.jpg'), [800, 1400], {}],
  // Mặt bằng điển hình từng tầng – trích nguyên bản từ brochure (tr.34–37), chỉ phóng to, không vẽ lại
  ...['tret', 'lung', 't2', 't3', 't4', 'thuong'].map((f) => [`fp-${f}`, E(`fp-${f}.png`), [360, 720], { q: 88 }]),
  ...['spa', 'family', 'coffee', 'shopping', 'sushi', 'cafe', 'dining'].map((f) => [`ls-${f}`, E(`ls-${f}.jpg`), [700], { q: 80 }]),
];

const sizes = {};
for (const [name, src, widths, opt] of jobs) {
  let base = sharp(src).rotate();
  if (opt.crop) base = base.extract(opt.crop);
  const meta = await base.clone().toBuffer({ resolveWithObject: true }).then((r) => r.info);
  sizes[name] = { w: meta.width, h: meta.height, widths: [] };
  for (const w of widths) {
    const target = opt.upscale ? w : Math.min(w, meta.width);
    const file = path.join(OUT, `${name}-${w}.webp`);
    await base.clone().resize({ width: target, kernel: 'lanczos3' }).webp({ quality: opt.q ?? 74, effort: 5 }).toFile(file);
    sizes[name].widths.push(w);
  }
  process.stdout.write(`${name} `);
}

// OG image 1200x630 (jpg cho Facebook/Zalo)
await sharp(S('12_phoi-canh/1_tong-the/PC-TT_tong-the-ban-dem.jpg')).resize(1200, 630, { fit: 'cover', position: 'centre' }).jpeg({ quality: 82 }).toFile(path.join(OUT, 'og-image.jpg'));

// Logo
for (const [n, f] of [['logo', 'logo.png'], ['logo-white', 'logo_white.png']]) {
  await sharp(E(f)).resize({ width: 480 }).png({ compressionLevel: 9 }).toFile(path.join(OUT, `${n}.png`));
  await sharp(E(f)).resize({ width: 480 }).webp({ quality: 90, alphaQuality: 100 }).toFile(path.join(OUT, `${n}.webp`));
}
// Favicon từ chữ "O" đa sắc trong logo
const logoMeta = await sharp(E('logo.png')).metadata();
const oBox = { left: Math.round(logoMeta.width * 0.585), top: 0, width: Math.round(logoMeta.width * 0.29), height: logoMeta.height };
for (const s of [32, 180, 512]) {
  await sharp(E('logo.png')).extract(oBox).resize(s, s, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toFile(path.join(OUT, `icon-${s}.png`));
}

fs.writeFileSync(path.join(OUT, 'sizes.json'), JSON.stringify(sizes, null, 1));
console.log('\nDone');
