/**
 * Nơi sinh tại Việt Nam (63 tỉnh/thành theo địa giới trước 2025 — tên quen thuộc trên giấy khai sinh)
 * và múi giờ lịch sử, phục vụ hiệu chỉnh giờ Mặt Trời thật.
 *
 * Kinh độ lấy theo tỉnh lỵ. Cờ `south` = phía nam vĩ tuyến 17 (ranh giới 1954–1975),
 * vì miền Nam từng dùng UTC+8 trong giai đoạn 1960–1975.
 */
import type { ProvinceInfo } from './cities';

interface VnProvince {
  name: string;
  capital: string;
  longitude: number;
  south: boolean;
}

const N = false;
const S = true;

const VN_PROVINCE_DATA: VnProvince[] = [
  // Miền Bắc (bắc vĩ tuyến 17)
  { name: 'Hà Nội', capital: 'Hà Nội', longitude: 105.85, south: N },
  { name: 'Hải Phòng', capital: 'Hải Phòng', longitude: 106.68, south: N },
  { name: 'Hà Giang', capital: 'Hà Giang', longitude: 104.98, south: N },
  { name: 'Cao Bằng', capital: 'Cao Bằng', longitude: 106.25, south: N },
  { name: 'Bắc Kạn', capital: 'Bắc Kạn', longitude: 105.83, south: N },
  { name: 'Tuyên Quang', capital: 'Tuyên Quang', longitude: 105.22, south: N },
  { name: 'Lào Cai', capital: 'Lào Cai', longitude: 103.97, south: N },
  { name: 'Điện Biên', capital: 'Điện Biên Phủ', longitude: 103.02, south: N },
  { name: 'Lai Châu', capital: 'Lai Châu', longitude: 103.46, south: N },
  { name: 'Sơn La', capital: 'Sơn La', longitude: 103.91, south: N },
  { name: 'Yên Bái', capital: 'Yên Bái', longitude: 104.87, south: N },
  { name: 'Hòa Bình', capital: 'Hòa Bình', longitude: 105.34, south: N },
  { name: 'Thái Nguyên', capital: 'Thái Nguyên', longitude: 105.84, south: N },
  { name: 'Lạng Sơn', capital: 'Lạng Sơn', longitude: 106.76, south: N },
  { name: 'Quảng Ninh', capital: 'Hạ Long', longitude: 107.08, south: N },
  { name: 'Bắc Giang', capital: 'Bắc Giang', longitude: 106.19, south: N },
  { name: 'Phú Thọ', capital: 'Việt Trì', longitude: 105.40, south: N },
  { name: 'Vĩnh Phúc', capital: 'Vĩnh Yên', longitude: 105.60, south: N },
  { name: 'Bắc Ninh', capital: 'Bắc Ninh', longitude: 106.07, south: N },
  { name: 'Hải Dương', capital: 'Hải Dương', longitude: 106.33, south: N },
  { name: 'Hưng Yên', capital: 'Hưng Yên', longitude: 106.05, south: N },
  { name: 'Thái Bình', capital: 'Thái Bình', longitude: 106.34, south: N },
  { name: 'Hà Nam', capital: 'Phủ Lý', longitude: 105.92, south: N },
  { name: 'Nam Định', capital: 'Nam Định', longitude: 106.17, south: N },
  { name: 'Ninh Bình', capital: 'Ninh Bình', longitude: 105.97, south: N },
  { name: 'Thanh Hóa', capital: 'Thanh Hóa', longitude: 105.78, south: N },
  { name: 'Nghệ An', capital: 'Vinh', longitude: 105.68, south: N },
  { name: 'Hà Tĩnh', capital: 'Hà Tĩnh', longitude: 105.90, south: N },
  { name: 'Quảng Bình', capital: 'Đồng Hới', longitude: 106.60, south: N },
  // Miền Trung, Tây Nguyên, miền Nam (nam vĩ tuyến 17)
  { name: 'Quảng Trị', capital: 'Đông Hà', longitude: 107.10, south: S },
  { name: 'Thừa Thiên Huế', capital: 'Huế', longitude: 107.59, south: S },
  { name: 'Đà Nẵng', capital: 'Đà Nẵng', longitude: 108.22, south: S },
  { name: 'Quảng Nam', capital: 'Tam Kỳ', longitude: 108.47, south: S },
  { name: 'Quảng Ngãi', capital: 'Quảng Ngãi', longitude: 108.80, south: S },
  { name: 'Bình Định', capital: 'Quy Nhơn', longitude: 109.22, south: S },
  { name: 'Phú Yên', capital: 'Tuy Hòa', longitude: 109.30, south: S },
  { name: 'Khánh Hòa', capital: 'Nha Trang', longitude: 109.19, south: S },
  { name: 'Ninh Thuận', capital: 'Phan Rang', longitude: 108.99, south: S },
  { name: 'Bình Thuận', capital: 'Phan Thiết', longitude: 108.10, south: S },
  { name: 'Kon Tum', capital: 'Kon Tum', longitude: 108.00, south: S },
  { name: 'Gia Lai', capital: 'Pleiku', longitude: 108.00, south: S },
  { name: 'Đắk Lắk', capital: 'Buôn Ma Thuột', longitude: 108.05, south: S },
  { name: 'Đắk Nông', capital: 'Gia Nghĩa', longitude: 107.69, south: S },
  { name: 'Lâm Đồng', capital: 'Đà Lạt', longitude: 108.44, south: S },
  { name: 'TP. Hồ Chí Minh', capital: 'TP. Hồ Chí Minh', longitude: 106.70, south: S },
  { name: 'Bình Phước', capital: 'Đồng Xoài', longitude: 106.90, south: S },
  { name: 'Tây Ninh', capital: 'Tây Ninh', longitude: 106.10, south: S },
  { name: 'Bình Dương', capital: 'Thủ Dầu Một', longitude: 106.65, south: S },
  { name: 'Đồng Nai', capital: 'Biên Hòa', longitude: 106.82, south: S },
  { name: 'Bà Rịa – Vũng Tàu', capital: 'Bà Rịa', longitude: 107.17, south: S },
  { name: 'Long An', capital: 'Tân An', longitude: 106.41, south: S },
  { name: 'Tiền Giang', capital: 'Mỹ Tho', longitude: 106.36, south: S },
  { name: 'Bến Tre', capital: 'Bến Tre', longitude: 106.38, south: S },
  { name: 'Trà Vinh', capital: 'Trà Vinh', longitude: 106.34, south: S },
  { name: 'Vĩnh Long', capital: 'Vĩnh Long', longitude: 105.97, south: S },
  { name: 'Đồng Tháp', capital: 'Cao Lãnh', longitude: 105.63, south: S },
  { name: 'An Giang', capital: 'Long Xuyên', longitude: 105.43, south: S },
  { name: 'Kiên Giang', capital: 'Rạch Giá', longitude: 105.08, south: S },
  { name: 'Cần Thơ', capital: 'Cần Thơ', longitude: 105.78, south: S },
  { name: 'Hậu Giang', capital: 'Vị Thanh', longitude: 105.47, south: S },
  { name: 'Sóc Trăng', capital: 'Sóc Trăng', longitude: 105.97, south: S },
  { name: 'Bạc Liêu', capital: 'Bạc Liêu', longitude: 105.72, south: S },
  { name: 'Cà Mau', capital: 'Cà Mau', longitude: 105.15, south: S },
];

/** Cùng dạng `ProvinceInfo` với bảng Trung Quốc để BirthForm dùng chung: mỗi tỉnh một mục là tỉnh lỵ. */
export const VN_PROVINCES: ProvinceInfo[] = VN_PROVINCE_DATA.map((p) => ({
  name: p.name,
  cities: [{ name: p.capital, longitude: p.longitude }],
}));

const BY_NAME = new Map(VN_PROVINCE_DATA.map((p) => [p.name, p]));

export function isVnProvince(name: string | undefined): boolean {
  return !!name && BY_NAME.has(name);
}

/** Số ngày tuyệt đối để so sánh mốc (không cần múi giờ). */
function dayNum(y: number, m: number, d: number): number {
  return Date.UTC(y, m - 1, d) / 86_400_000;
}

/**
 * Các mốc đổi giờ của miền Nam theo tzdata (Asia/Ho_Chi_Minh):
 *   … +07 → 1942-12-31 → +08 → 1945-03-15 → +09 → 1945-09-02 → +07 → 1947-04-01 → +08
 *   → 1955-07-01 → +07 → 1960-01-01 → +08 → 1975-06-13 → +07
 * Miền Bắc: giống miền Nam tới 1955-07-01 (thời Pháp/Nhật), sau đó dùng +07 liên tục.
 * Mốc thật rơi vào nửa đêm hoặc sát nửa đêm nên so sánh theo ngày là đủ.
 */
const SOUTH_ERAS: [number, number][] = [
  [dayNum(1942, 12, 31), 480],
  [dayNum(1945, 3, 15), 540],
  [dayNum(1945, 9, 2), 420],
  [dayNum(1947, 4, 1), 480],
  [dayNum(1955, 7, 1), 420],
  [dayNum(1960, 1, 1), 480],
  [dayNum(1975, 6, 13), 420],
];
const NORTH_CUTOFF = dayNum(1955, 7, 1);

/** Độ lệch UTC (phút) của giờ đồng hồ tại tỉnh đó vào ngày sinh. */
export function vnUtcOffsetMinutes(province: string, year: number, month: number, day: number): number {
  const p = BY_NAME.get(province);
  if (!p || !year || !month || !day) return 420;
  const t = dayNum(year, month, day);
  if (!p.south && t >= NORTH_CUTOFF) return 420;
  let offset = 420;
  for (const [start, off] of SOUTH_ERAS) {
    if (t >= start) offset = off;
    else break;
  }
  return offset;
}

export function formatUtcOffset(minutes: number): string {
  const sign = minutes >= 0 ? '+' : '−';
  const abs = Math.abs(minutes);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  return `UTC${sign}${h}${m ? ':' + String(m).padStart(2, '0') : ''}`;
}
