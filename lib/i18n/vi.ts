/**
 * Việt hóa giao diện: bảng thuật ngữ Hán → Hán-Việt và các hàm hiển thị.
 *
 * Nguyên tắc: dữ liệu nội bộ (tên sao, tên cung, tứ hóa…) vẫn giữ chữ Hán làm khóa,
 * vì thuật toán và kho kiến thức tra theo chữ Hán. Chỉ đổi sang tiếng Việt ở lớp hiển thị.
 *
 * - `term(zh)`   : đổi đúng một thuật ngữ (tên sao, cung, can chi, cục…); không có thì trả lại nguyên văn.
 * - `tx(text)`   : thay mọi thuật ngữ nhiều chữ xuất hiện trong một chuỗi dài (dùng cho chuỗi sinh động).
 * - `ganzhi()`   : can chi từ chỉ số (0–9, 0–11).
 */

export const STEMS_VI = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'] as const;
export const BRANCHES_VI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'] as const;

const STEMS_ZH = '甲乙丙丁戊己庚辛壬癸';
const BRANCHES_ZH = '子丑寅卯辰巳午未申酉戌亥';

/** Tên sao (14 chính tinh + phụ tinh + tạp diệu do engine an). */
export const STAR_VI: Record<string, string> = {
  // 14 chính tinh
  紫微: 'Tử Vi', 天机: 'Thiên Cơ', 太阳: 'Thái Dương', 武曲: 'Vũ Khúc', 天同: 'Thiên Đồng',
  廉贞: 'Liêm Trinh', 天府: 'Thiên Phủ', 太阴: 'Thái Âm', 贪狼: 'Tham Lang', 巨门: 'Cự Môn',
  天相: 'Thiên Tướng', 天梁: 'Thiên Lương', 七杀: 'Thất Sát', 破军: 'Phá Quân',
  // Lục cát, lục sát, Lộc Mã
  左辅: 'Tả Phụ', 右弼: 'Hữu Bật', 文昌: 'Văn Xương', 文曲: 'Văn Khúc', 天魁: 'Thiên Khôi', 天钺: 'Thiên Việt',
  禄存: 'Lộc Tồn', 天马: 'Thiên Mã', 擎羊: 'Kình Dương', 陀罗: 'Đà La', 火星: 'Hỏa Tinh', 铃星: 'Linh Tinh',
  地空: 'Địa Không', 地劫: 'Địa Kiếp',
  // Tạp diệu
  红鸾: 'Hồng Loan', 天喜: 'Thiên Hỷ', 天姚: 'Thiên Diêu', 咸池: 'Hàm Trì', 天刑: 'Thiên Hình',
  三台: 'Tam Thai', 八座: 'Bát Tọa', 恩光: 'Ân Quang', 天贵: 'Thiên Quý', 台辅: 'Thai Phụ', 封诰: 'Phong Cáo',
  天巫: 'Thiên Vu', 天福: 'Thiên Phúc', 天官: 'Thiên Quan', 天厨: 'Thiên Trù', 天才: 'Thiên Tài', 天寿: 'Thiên Thọ',
  龙池: 'Long Trì', 凤阁: 'Phượng Các', 解神: 'Giải Thần', 年解: 'Niên Giải', 天德: 'Thiên Đức', 月德: 'Nguyệt Đức',
  龙德: 'Long Đức', 天月: 'Thiên Nguyệt', 阴煞: 'Âm Sát', 天空: 'Thiên Không', 孤辰: 'Cô Thần', 寡宿: 'Quả Tú',
  蜚廉: 'Phi Liêm', 破碎: 'Phá Toái', 华盖: 'Hoa Cái', 天哭: 'Thiên Khốc', 天虚: 'Thiên Hư', 天伤: 'Thiên Thương',
  天使: 'Thiên Sứ', 劫煞: 'Kiếp Sát', 大耗: 'Đại Hao', 截空: 'Triệt Không', 旬空: 'Tuần Không',
  副旬: 'Phó Tuần', 副截: 'Phó Triệt', 空亡: 'Không Vong', 截路: 'Triệt Lộ', 旬中: 'Tuần Trung',
  // Vòng Bác Sĩ
  博士: 'Bác Sĩ', 力士: 'Lực Sĩ', 青龙: 'Thanh Long', 小耗: 'Tiểu Hao', 将军: 'Tướng Quân', 奏书: 'Tấu Thư',
  飞廉: 'Phi Liêm', 喜神: 'Hỷ Thần', 病符: 'Bệnh Phù', 伏兵: 'Phục Binh', 官府: 'Quan Phủ',
  // Vòng Tướng Tinh (tướng tiền)
  将星: 'Tướng Tinh', 攀鞍: 'Phan Yên', 岁驿: 'Tuế Dịch', 息神: 'Tức Thần', 灾煞: 'Tai Sát', 天煞: 'Thiên Sát',
  指背: 'Chỉ Bối', 月煞: 'Nguyệt Sát', 亡神: 'Vong Thần',
  // Vòng Thái Tuế (tuế tiền)
  岁建: 'Tuế Kiến', 晦气: 'Hối Khí', 丧门: 'Tang Môn', 贯索: 'Quán Sách', 官符: 'Quan Phù', 白虎: 'Bạch Hổ',
  吊客: 'Điếu Khách', 岁破: 'Tuế Phá', 太岁: 'Thái Tuế',
  // Vòng Tràng Sinh
  长生: 'Tràng Sinh', 沐浴: 'Mộc Dục', 冠带: 'Quan Đới', 临官: 'Lâm Quan', 帝旺: 'Đế Vượng',
  // Sao lưu
  流禄: 'Lưu Lộc', 流羊: 'Lưu Kình', 流陀: 'Lưu Đà', 流马: 'Lưu Mã', 流魁: 'Lưu Khôi', 流钺: 'Lưu Việt',
  流昌: 'Lưu Xương', 流曲: 'Lưu Khúc', 流鸾: 'Lưu Loan', 流喜: 'Lưu Hỷ',
  运禄: 'Vận Lộc', 运羊: 'Vận Kình', 运陀: 'Vận Đà', 运马: 'Vận Mã', 运魁: 'Vận Khôi', 运钺: 'Vận Việt',
  运昌: 'Vận Xương', 运曲: 'Vận Khúc', 运鸾: 'Vận Loan', 运喜: 'Vận Hỷ',
};

/** Tên 12 cung. */
export const PALACE_VI: Record<string, string> = {
  命宫: 'Mệnh', 命: 'Mệnh', 兄弟: 'Huynh Đệ', 夫妻: 'Phu Thê', 子女: 'Tử Nữ', 财帛: 'Tài Bạch', 疾厄: 'Tật Ách',
  迁移: 'Thiên Di', 仆役: 'Nô Bộc', 交友: 'Nô Bộc', 奴仆: 'Nô Bộc', 官禄: 'Quan Lộc', 事业: 'Quan Lộc',
  田宅: 'Điền Trạch', 福德: 'Phúc Đức', 父母: 'Phụ Mẫu', 身宫: 'Thân', 来因: 'Lai Nhân',
};

// Dạng có hậu tố 宫 (兄弟宫, 夫妻宫…) mà một số nơi trong engine dùng.
for (const [k, v] of Object.entries({ ...PALACE_VI })) {
  if (!k.endsWith('宫')) PALACE_VI[`${k}宫`] ??= v;
}

/** Tứ hóa. */
export const SIHUA_VI: Record<string, string> = { 禄: 'Lộc', 权: 'Quyền', 科: 'Khoa', 忌: 'Kỵ' };

/** Độ sáng. */
export const BRIGHTNESS_VI: Record<string, string> = {
  庙: 'Miếu', 旺: 'Vượng', 得: 'Đắc', 利: 'Lợi', 平: 'Bình', 不: 'Bất', 闲: 'Nhàn', 陷: 'Hãm', 地: 'Địa',
};

/** Ngũ hành cục, âm dương nam nữ, giờ… */
export const MISC_VI: Record<string, string> = {
  水二局: 'Thủy Nhị Cục', 木三局: 'Mộc Tam Cục', 金四局: 'Kim Tứ Cục', 土五局: 'Thổ Ngũ Cục', 火六局: 'Hỏa Lục Cục',
  阳男: 'Dương Nam', 阴男: 'Âm Nam', 阳女: 'Dương Nữ', 阴女: 'Âm Nữ',
  男: 'Nam', 女: 'Nữ',
  大限: 'Đại hạn', 小限: 'Tiểu hạn', 流年: 'Lưu niên', 流月: 'Lưu nguyệt', 流日: 'Lưu nhật', 流时: 'Lưu thời',
  本命: 'Bản mệnh', 命主: 'Mệnh chủ', 身主: 'Thân chủ', 五行局: 'Ngũ hành cục',
  三方四正: 'Tam phương tứ chính', 对宫: 'Đối cung', 空宫: 'Vô chính diệu', 自化: 'Tự hóa',
  化禄: 'Hóa Lộc', 化权: 'Hóa Quyền', 化科: 'Hóa Khoa', 化忌: 'Hóa Kỵ', 四化: 'Tứ hóa',
  子时: 'giờ Tý', 丑时: 'giờ Sửu', 寅时: 'giờ Dần', 卯时: 'giờ Mão', 辰时: 'giờ Thìn', 巳时: 'giờ Tỵ',
  午时: 'giờ Ngọ', 未时: 'giờ Mùi', 申时: 'giờ Thân', 酉时: 'giờ Dậu', 戌时: 'giờ Tuất', 亥时: 'giờ Hợi',
  金: 'Kim', 木: 'Mộc', 水: 'Thủy', 火: 'Hỏa', 土: 'Thổ',
  紫微斗数: 'Tử Vi Đẩu Số', 倪海厦: 'Nghê Hải Hạ', 倪师: 'Thầy Nghê', 天纪: 'Thiên Kỷ',
};

const ALL_TERMS: Record<string, string> = {
  ...MISC_VI, ...BRIGHTNESS_VI, ...SIHUA_VI, ...PALACE_VI, ...STAR_VI,
};

// Can chi hai chữ (甲子…癸亥) và can/chi đơn
for (let s = 0; s < 10; s++) {
  ALL_TERMS[STEMS_ZH[s]] ??= STEMS_VI[s];
  for (let b = 0; b < 12; b++) {
    if (s % 2 === b % 2) ALL_TERMS[STEMS_ZH[s] + BRANCHES_ZH[b]] = `${STEMS_VI[s]} ${BRANCHES_VI[b]}`;
  }
}
for (let b = 0; b < 12; b++) ALL_TERMS[BRANCHES_ZH[b]] ??= BRANCHES_VI[b];

/** Đổi một thuật ngữ Hán sang Hán-Việt; không biết thì trả lại nguyên văn. */
export function term(zh: string | undefined | null): string {
  if (!zh) return '';
  const hit = ALL_TERMS[zh];
  if (hit) return hit;
  // "X化Y" / "Y化" kiểu "巨门化禄"
  const m = zh.match(/^(.+?)化([禄权科忌])$/);
  if (m && ALL_TERMS[m[1]]) return `${ALL_TERMS[m[1]]} hóa ${SIHUA_VI[m[2]]}`;
  return zh;
}

export const starName = (zh: string) => STAR_VI[zh] ?? term(zh);
export const palaceName = (zh: string) => PALACE_VI[zh] ?? term(zh);
export const sihuaName = (zh: string | undefined) => (zh ? SIHUA_VI[zh] ?? zh : '');
export const brightnessName = (zh: string | undefined) => (zh ? BRIGHTNESS_VI[zh] ?? zh : '');

/** Can chi từ chỉ số. */
export function ganzhi(stem: number, branch: number): string {
  return `${STEMS_VI[stem] ?? ''} ${BRANCHES_VI[branch] ?? ''}`.trim();
}

// Chỉ thay các thuật ngữ từ 2 chữ trở lên khi quét chuỗi tự do — chữ đơn (金, 平, 命…) quá dễ nhầm.
const SCAN_KEYS = Object.keys(ALL_TERMS)
  .filter((k) => k.length >= 2)
  .sort((a, b) => b.length - a.length);
const SCAN_RE = new RegExp(SCAN_KEYS.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'g');

/**
 * Thay mọi thuật ngữ nhiều chữ trong một chuỗi bằng Hán-Việt (có khoảng trắng hai bên khi cần).
 * Dùng cho nhãn ngắn sinh động (tên cách cục, chú thích). Văn bản dài của kho kiến thức không nên đi qua đây.
 */
export function tx(text: string | undefined | null): string {
  if (!text) return '';
  return text
    .replace(SCAN_RE, (k) => ` ${ALL_TERMS[k]} `)
    .replace(/\s{2,}/g, ' ')
    .replace(/\s+([，。、；：,.;:！？!?）)】」])/g, '$1')
    .replace(/([（(【「])\s+/g, '$1')
    .trim();
}

/** Định dạng số tuổi/âm lịch kiểu Việt. */
export const LUNAR_MONTHS_VI = ['Giêng', 'Hai', 'Ba', 'Tư', 'Năm', 'Sáu', 'Bảy', 'Tám', 'Chín', 'Mười', 'Một', 'Chạp'];
export function lunarDateVi(month: number, day: number, isLeap = false): string {
  const m = Math.abs(month);
  return `ngày ${day} tháng ${m}${isLeap ? ' (nhuận)' : ''}`;
}
