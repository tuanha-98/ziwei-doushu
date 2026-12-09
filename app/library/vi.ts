/**
 * Việt hóa phần siêu dữ liệu của kho cổ thư (tên sách, tác giả, giới thiệu, tên chương).
 * Nguyên văn đoạn văn vẫn giữ Hán văn; chỉ phần điều hướng được dịch.
 * Tra theo chữ Hán gốc, không có thì trả lại nguyên văn.
 */

const BOOK_VI: Record<string, { title: string; author: string; intro: string }> = {
  quanji: {
    title: 'Tử Vi Đẩu Số Toàn Tập',
    author: 'Tương truyền do Trần Đoàn tổ sư truyền lại',
    intro: 'Một trong những cổ thư uy tín nhất của Tử Vi Đẩu Số, tương truyền do Trần Đoàn tổ sư đời Tống truyền dạy. Là nguồn dẫn chứng cốt lõi của hệ thống «Thiên Kỷ» của Nghê Hải Hạ.',
  },
  quanshu: {
    title: 'Tử Vi Đẩu Số Toàn Thư',
    author: 'La Hồng Tiên biên soạn',
    intro: 'Cổ thư có hệ thống nhất của Tử Vi Đẩu Số, nhấn mạnh mối quan hệ giữa mười hai cung và Tứ hóa. Là giáo trình chính của giới học Tử Vi từ đời Thanh trở về sau.',
  },
  gusuifu: {
    title: 'Cốt Tủy Phú',
    author: 'Truyền thừa cổ thư Tử Vi Đẩu Số (không rõ tác giả)',
    intro: 'Khẩu quyết cốt lõi cô đọng nhất của Tử Vi Đẩu Số, toàn văn khoảng 1500 chữ. «Thiên Kỷ» của Nghê Hải Hạ nhiều lần dẫn bài phú này; là kinh điển mà người học Tử Vi phải đọc.',
  },
};

const DYNASTY_VI: Record<string, string> = {
  明代: 'Đời Minh', 清代: 'Đời Thanh', 宋代: 'Đời Tống', 元代: 'Đời Nguyên', 现代: 'Hiện đại',
};

/** Tên chương và phụ đề (khóa = chữ Hán gốc). */
const CHAPTER_VI: Record<string, string> = {
  // Toàn Tập
  '卷一·总论': 'Quyển 1 · Tổng luận',
  '紫微斗数的基本立法': 'Phép lập cơ bản của Tử Vi Đẩu Số',
  '卷二·紫微星论': 'Quyển 2 · Luận sao Tử Vi',
  '帝座之尊': 'Ngôi đế tọa tôn quý',
  '卷三·南斗六星论': 'Quyển 3 · Luận sáu sao Nam Đẩu',
  '天府、太阴、贪狼、巨门、天相、天梁': 'Thiên Phủ, Thái Âm, Tham Lang, Cự Môn, Thiên Tướng, Thiên Lương',
  '卷四·北斗六星论': 'Quyển 4 · Luận sáu sao Bắc Đẩu',
  '紫微、天机、太阳、武曲、廉贞、破军': 'Tử Vi, Thiên Cơ, Thái Dương, Vũ Khúc, Liêm Trinh, Phá Quân',
  '卷五·四化与格局论': 'Quyển 5 · Luận Tứ hóa và cách cục',
  '四化之力与重要格局': 'Sức mạnh của Tứ hóa và các cách cục quan trọng',
  // Toàn Thư
  '十二宫论·命宫': 'Luận mười hai cung · Cung Mệnh',
  '看命之根本': 'Gốc rễ của việc xem mệnh',
  '十二宫论·财帛宫': 'Luận mười hai cung · Cung Tài Bạch',
  '财源所在': 'Nơi khởi nguồn tài lộc',
  '十二宫论·官禄宫': 'Luận mười hai cung · Cung Quan Lộc',
  '事业之根': 'Gốc rễ của sự nghiệp',
  '十二宫论·夫妻宫': 'Luận mười hai cung · Cung Phu Thê',
  '配偶气场': 'Khí trường của người phối ngẫu',
  '四化论': 'Luận Tứ hóa',
  '化禄化权化科化忌': 'Hóa Lộc, Hóa Quyền, Hóa Khoa, Hóa Kỵ',
  '机月同梁格': 'Cách Cơ Nguyệt Đồng Lương',
  '稳定累积之命': 'Mệnh ổn định, tích lũy dần',
  '双禄朝垣格': 'Cách Song Lộc triều viên',
  '富比陶朱': 'Giàu sánh Đào Chu',
  // Cốt Tủy Phú
  '总论篇': 'Thiên tổng luận',
  '紫微斗数的基本立论': 'Lập luận cơ bản của Tử Vi Đẩu Số',
  '紫微星论': 'Luận sao Tử Vi',
  '帝座之尊，得辅则贵': 'Ngôi đế tọa tôn quý, được Tả Hữu phò tá thì quý',
  '七杀星论': 'Luận sao Thất Sát',
  '将星孤独，宜武职': 'Tướng tinh cô độc, hợp nghiệp võ',
  '杀破狼格': 'Cách Sát Phá Lang',
  '开创闯荡，变动之命': 'Mệnh khai sáng, bôn ba, nhiều biến động',
  '机月同梁': 'Cơ Nguyệt Đồng Lương',
  '稳定累积，宜公职': 'Ổn định tích lũy, hợp làm công chức',
  '四化星论': 'Luận các sao Tứ hóa',
  '化禄化权化科化忌之吉凶': 'Cát hung của Hóa Lộc, Hóa Quyền, Hóa Khoa, Hóa Kỵ',
  '辅弼魁钺论': 'Luận Phụ Bật Khôi Việt',
  '六吉星之贵': 'Cái quý của lục cát tinh',
  '六煞星论': 'Luận lục sát tinh',
  '羊陀火铃空劫之凶': 'Cái hung của Kình, Đà, Hỏa, Linh, Không, Kiếp',
  '十二宫论': 'Luận mười hai cung',
  '各宫主象与吉凶': 'Chủ tượng và cát hung của từng cung',
};

export const bookTitleVi = (slug: string, zh: string) => BOOK_VI[slug]?.title ?? zh;
export const bookAuthorVi = (slug: string, zh: string) => BOOK_VI[slug]?.author ?? zh;
export const bookIntroVi = (slug: string, zh: string) => BOOK_VI[slug]?.intro ?? zh;
export const dynastyVi = (zh: string) => DYNASTY_VI[zh] ?? zh;
export const chapterVi = (zh: string | undefined) => (zh ? CHAPTER_VI[zh] ?? zh : '');

export const CLASSICAL_NOTE = 'Nội dung kinh điển hiển thị nguyên văn Hán văn; bản dịch tiếng Việt sẽ bổ sung sau.';
