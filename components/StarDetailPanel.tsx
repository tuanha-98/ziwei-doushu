'use client';
import { motion, AnimatePresence } from 'framer-motion';
import type { Star } from '@/lib/ziwei/types';
import { STAR_DESCRIPTIONS } from '@/lib/ziwei/constants';
import { starName, palaceName as palaceNameVi, sihuaName, term } from '@/lib/i18n/vi';

const palaceVi = (zh: string) => palaceNameVi(zh.replace(/宫$/, ''));

interface StarDetailPanelProps {
  star: Star | null;
  palaceName?: string;
  onClose: () => void;
}

// Luận giải chi tiết từng sao theo hệ thống Nghê Hải Hạ (tham khảo Cố Tường Hoằng «Phi tinh Tử Vi Đẩu Số toàn thư» và Nam Bắc Sơn Nhân «Tử Vi Đẩu Số toàn thư»).
// `classical` giữ nguyên văn Hán văn; các trường khác đã dịch sang tiếng Việt.
const STAR_DETAIL: Record<string, {
  niHaixia: string;
  classical: string;
  bestPalace: string;
  worstPalace: string;
  career: string;
  relationship: string;
  wealth: string;
  health: string;
}> = {
  '紫微': {
    niHaixia: 'Thầy Nghê cho rằng Tử Vi là sao hoàng đế; người Tử Vi tọa Mệnh mang khí chất cô ngạo, thích ở một mình, không thích bị người khác quản. Tử Vi cần Tả Phụ, Hữu Bật giáp hai bên mới phát huy được khí chất đế vương, nếu không chỉ là "cô quân" — giàu mà không sang. Tử Vi ở Thìn, Tuất là tốt nhất, cùng Thiên Phủ tạo thành cách song tinh, tài quan song mỹ, có thể ra làm tướng, vào làm tướng quốc. Tử Vi sợ nhất Hỏa Tinh, Linh Tinh, Kình Dương, Đà La đồng cung; gặp sát thì cô quý, có quyền mà không có tiền.',
    classical: '古诀：「紫微帝座临命主尊贵，统领众星，坐命者主权威显达。」南北山人注：「紫微守命于辰位，财官双美，出将入相，位至三公；子宫安命者，富贵不耐久，日后不美。」',
    bestPalace: 'Cung Mệnh (Thìn, Tuất), cung Quan Lộc',
    worstPalace: 'Cung Tật Ách, cung Phu Thê',
    career: 'Chính trường, cấp quản lý, tự lập nghiệp; khí chất đế vương bẩm sinh, hợp vị trí lãnh đạo tự mình gánh vác một phương',
    relationship: 'Trong tình cảm thường bị động, lòng tự trọng cao, cần đối phương chủ động; có xu hướng cô độc, kết hôn muộn thì tốt',
    wealth: 'Tài vận ổn định, giữ của giỏi hơn khai phá; ở Thìn, Tuất tài quan song mỹ, hợp nhất với đầu tư kiểu tích lũy',
    health: 'Thuộc Thổ, chú ý tỳ vị, hệ tiêu hóa. Kỵ làm việc quá sức, nên giữ nếp sinh hoạt điều độ',
  },
  '天机': {
    niHaixia: 'Thầy Nghê nói Thiên Cơ là sao tham mưu, sao thông minh nhất, nhưng thông minh lộ ra ngoài thì hại thân. Thiên Cơ hóa Kỵ là rắc rối nhất, ứng với câu "thông minh lại bị thông minh hại". Thiên Cơ thuộc Mộc, linh hoạt hay biến; tọa Mệnh thì tư duy nhạy bén nhưng thường nhiều mưu ít quyết, cần rời quê đi xa mới phát triển; tùy cơ ứng biến là đặc điểm lớn nhất.',
    classical: '古诀：「为人生精滑，自好作经营，天机星属木，商买皆多机见，离宗必远亲，机谋必远离亲。」南北山人注：「天机居庙旺地，主人生精明，善策划；居陷地则暗淡，人人皆从商为业。」',
    bestPalace: 'Cung Mệnh (ở Mão), cung Quan Lộc',
    worstPalace: 'Cung Phu Thê',
    career: 'Chuyên gia kỹ thuật, quân sư, nhà nghiên cứu, CNTT, hoạch định; dùng đầu óc nhiều hơn tay chân, hợp phát triển xa quê',
    relationship: 'Tình cảm hay thay đổi, suy nghĩ quá nhiều, khó chuyên nhất; nên kết hôn muộn, sau khi cưới cần học cách buông bớt lo nghĩ',
    wealth: 'Kiếm tiền nhờ trí tuệ và kỹ năng, không giỏi giữ của; lấy chuyên môn kỹ thuật làm nghề thì tài vận ổn định',
    health: 'Thuộc Mộc, chú ý gan mật, hệ thần kinh. Suy nghĩ nặng dễ mất ngủ, nên tập tĩnh tâm, thiền định',
  },
  '太阳': {
    niHaixia: 'Thầy Nghê cho rằng Thái Dương là sao mang tính "đại nam tử"; từ Mão đến Ngọ là nhập miếu, quang minh chính đại; sau Ngọ dần lạc hãm. Người Thái Dương tọa Mệnh hào phóng, trọng thể diện; mệnh nam thì hợp, mệnh nữ thì quá mạnh mẽ. Thái Dương đại diện cho cha và bề trên; ở cung Mệnh chủ tính cách hướng ngoại, cởi mở, thích được mọi người nhìn thấy, hợp nhất với công chức hoặc sự nghiệp công chúng. Lạc hãm thì trước siêng sau lười, cô quả lao lực.',
    classical: '古诀：「太阳居午为入庙，光辉大放，主贵显，男命最佳；落陷则孤寡劳碌，先勤后懒。」南北山人注：「太阳在午宫守命，财官双美，出将入相；辰位安命，中年财官变美，乙年生人遇凶亦大利。」',
    bestPalace: 'Cung Mệnh (từ Mão đến Ngọ), cung Quan Lộc',
    worstPalace: 'Cung Phu Thê (mệnh nữ), cung Tật Ách',
    career: 'Công chức, chính trường, quản lý, quan hệ công chúng, giáo dục, truyền thông; thích đứng trước đám đông, hợp sự nghiệp công chúng',
    relationship: 'Mệnh nam có duyên tốt nhưng đa tình; mệnh nữ độc lập, mạnh mẽ, hôn nhân cần mài giũa, nên tìm người dịu dàng, chu đáo',
    wealth: 'Tài vận nhờ nỗ lực, hào phóng hay cho, không giỏi tích lũy; nhập miếu thì tài vận vượng, lạc hãm thì tài vận thăng trầm',
    health: 'Thuộc Hỏa, chú ý tim, mắt. Khi lạc hãm dễ lao lực quá độ, cần nghỉ ngơi đầy đủ',
  },
  '武曲': {
    niHaixia: 'Thầy Nghê xem Vũ Khúc là chủ tinh của tài bạch, cứng rắn không khuất phục, sợ nhất cô khắc. Người Vũ Khúc tọa Mệnh ý chí kiên định, hợp tài chính, quản lý tiền bạc, nhưng trong tình cảm quá thẳng, dễ làm tổn thương người khác. Vũ Khúc hóa Kỵ phải cẩn thận tai nạn, huyết quang. Vũ Khúc ở Thìn, Tuất, Sửu, Mùi được vượng địa, đồng cung với Thất Sát thành cách "tướng tài", là cách cục tài phú rất tốt.',
    classical: '古诀：「武曲属金，刚强之性，一生多刑克；守命于旺地，出将入相。」南北山人注：「武曲守命，三方四正俱吉，财官双美，武职加辅弼昌曲，亦主大贵；与七杀同宫，为将财格，主大富。」',
    bestPalace: 'Cung Mệnh (Thìn, Tuất, Sửu, Mùi), cung Tài Bạch, cung Quan Lộc',
    worstPalace: 'Cung Phu Thê',
    career: 'Tài chính, quân đội, cảnh sát, kế toán, kỹ thuật công trình; năng lực thực thi cực mạnh, hợp lĩnh vực cần bản lĩnh và quyết đoán',
    relationship: 'Tình cảm thẳng thắn, thiếu lãng mạn, cần người bạn đời dịu dàng bù trừ; kỵ cô khắc trong tình cảm',
    wealth: 'Bản thân là tài tinh, tài vận rất mạnh, khả năng quản lý tài chính vượt trội; ở Thìn, Tuất tài quan song mỹ',
    health: 'Thuộc Kim, chú ý phổi, hệ hô hấp, răng. Khi hóa Kỵ cần đề phòng tai nạn, huyết quang',
  },
  '天同': {
    niHaixia: 'Thầy Nghê nói Thiên Đồng là phúc tinh, cũng là sao lười nhất. Thiên Đồng tọa Mệnh thích hưởng phúc, không thích cạnh tranh, hợp công việc ổn định. Thiên Đồng đồng cung với Thiên Lương là tốt nhất, vừa được hưởng phúc vừa có chỗ dựa. Thiên Đồng hóa Lộc là hóa Lộc đẹp nhất, chủ cả đời cơm áo không lo, vui vẻ thong dong. Thiên Đồng kỵ lạc hãm, lạc hãm thì phúc giảm, cần hóa giải với hung tinh.',
    classical: '古诀：「天同为福德之星，坐命者享福有余，主一生逍遥自在，不必劳苦。」南北山人注：「天同守命，三方无煞，一生快乐，衣食丰足；加吉星则富贵双全，为人温和，多人缘。」',
    bestPalace: 'Cung Mệnh, cung Phúc Đức',
    worstPalace: 'Cung Quan Lộc',
    career: 'Dịch vụ, giải trí, ẩm thực, văn nghệ; môi trường nhẹ nhàng vui vẻ là hợp nhất, kỵ cạnh tranh áp lực cao',
    relationship: 'Tình cảm ôn hòa, không chủ động, dễ tiếp nhận một cách bị động; hôn nhân khá ổn định, tính tình dễ gần',
    wealth: 'Tài vận không nổi bật, dựa vào thu nhập ổn định, không giỏi đầu cơ; cơm áo không lo nhưng khó đại phú',
    health: 'Thuộc Thủy, chú ý thận, bàng quang. Thể chất khá yếu, nên vận động vừa phải, giữ tâm thái thư thái',
  },
  '廉贞': {
    niHaixia: 'Thầy Nghê cho rằng Liêm Trinh là "thứ đào hoa", tài hoa dồi dào nhưng tình cảm phức tạp. Liêm Trinh hóa Kỵ rất hung, đại diện kiện tụng, lao ngục, tai nạn. Liêm Trinh đồng cung Thiên Tướng thì hóa hung thành cát, thành cách "hành chính ấn thụ". Liêm Trinh ngũ hành thuộc Hỏa, tính cách cương liệt, cả đời nhiều thăng trầm, tài nghệ xuất chúng; nếu giữ được chính đạo, không đi lệch, có thể thành đại khí.',
    classical: '古诀：「廉贞为次桃花，才华横溢，感情多波折；廉相同宫，化凶为吉，成行政印绶格，可掌权柄。」南北山人注：「廉贞守命，见吉星则才华出众，化忌则官司缠身，主血光之灾，须防。」',
    bestPalace: 'Cung Quan Lộc (đi cùng Thiên Tướng), cung Mệnh (khi hóa Lộc)',
    worstPalace: 'Cung Mệnh (khi hóa Kỵ), cung Phu Thê',
    career: 'Nghệ thuật, giải trí, pháp luật, công chức (đi cùng Thiên Tướng); tài nghệ xuất chúng, giữ nghề chính đáng mới bền lâu',
    relationship: 'Đào hoa nhiều, tình cảm phức tạp, dễ gặp rắc rối tình cảm; nên kết hôn muộn, chọn người bạn đời chín chắn',
    wealth: 'Tài vận thăng trầm, kiếm tiền nhờ tài nghệ; khi hóa Kỵ đề phòng tranh chấp tài chính và rủi ro pháp lý',
    health: 'Thuộc Hỏa, chú ý tim, máu, gan. Khi hóa Kỵ đề phòng tai nạn và phẫu thuật, lưu ý huyết quang',
  },
  '天府': {
    niHaixia: 'Thầy Nghê nói Thiên Phủ là sao kho tài, sao giữ thành; không chủ động phát tài nhưng giữ được tài sản. Người Thiên Phủ tọa Mệnh điềm đạm, bảo thủ; mệnh nữ là tốt nhất, có thể vượng phu hưng gia. Thiên Phủ thích nhất đồng cung hoặc đối chiếu với Tử Vi, thành cách song tinh, tài quan song mỹ. Thiên Phủ sợ Không Kiếp giáp, gặp Không Kiếp thì kho tài cạn đáy, không giữ được tiền.',
    classical: '古诀：「天府为财库之星，守命者稳重保守，主积财旺家；女命逢之，能旺夫益子，家道兴隆。」南北山人注：「天府守命，三方吉聚，财官双美，富贵安康；遇空劫，则财库破漏，难以积财。」',
    bestPalace: 'Cung Mệnh, cung Tài Bạch, cung Điền Trạch',
    worstPalace: 'Cung Thiên Di',
    career: 'Quản lý hành chính, tài vụ, bảo hiểm, bất động sản; cầu ổn định không mạo hiểm, hợp nghề giữ thành',
    relationship: 'Tình cảm ổn định, chăm lo gia đình, là người bạn đời tốt; coi trọng cảm giác an toàn và bảo đảm kinh tế cho gia đình',
    wealth: 'Tài vận rất tốt, khả năng giữ của mạnh; hợp nhất với đầu tư tích lũy và mua sắm bất động sản',
    health: 'Thuộc Thổ, chú ý tỳ vị, tiêu hóa. Thể chất vững vàng, nên giữ ăn uống, sinh hoạt điều độ',
  },
  '太阴': {
    niHaixia: 'Thầy Nghê cho rằng Thái Âm là tài tinh, lợi cho mệnh nữ, cũng là sao đại diện cho mẹ và vợ trong mệnh nam. Thái Âm nhập miếu thì tài vận cực tốt, hãm địa thì tài vận bị cản trở. Thái Âm hóa Kỵ cần chú ý vấn đề của người thân là nữ. Thái Âm ở Hợi, Tý nhập miếu, ánh sáng chiếu khắp, đại diện sự thanh nhã tinh tế, tình cảm phong phú, coi trọng thế giới nội tâm và đời sống tinh thần.',
    classical: '古诀：「太阴为财星，利女命；亥子入庙，光辉全照，财运极旺；午位落陷，忧郁多情，财运平淡。」南北山人注：「太阴守命，入庙者财富优厚，女命尤佳；落陷者需努力方能致富，情感细腻。」',
    bestPalace: 'Cung Mệnh (Hợi, Tý), cung Tài Bạch',
    worstPalace: 'Cung Mệnh (ở Ngọ — hãm địa)',
    career: 'Tài vụ, tài chính, bất động sản, nghệ thuật, giáo dục; tinh tế, kiên nhẫn, hợp nghề cần thẩm mỹ và sự dịu dàng',
    relationship: 'Tình cảm dịu dàng tinh tế, coi trọng cảm nhận nội tâm, cần mối quan hệ ổn định mang lại cảm giác an toàn',
    wealth: 'Nhập miếu thì tài vận rất vượng, lạc hãm thì phải nỗ lực; quản lý tiền cẩn thận, giỏi tích lũy, không giỏi mạo hiểm',
    health: 'Thuộc Thủy, chú ý thận, tử cung (mệnh nữ). Cảm xúc dao động ảnh hưởng sức khỏe, nên giữ tâm trạng thoải mái',
  },
  '贪狼': {
    niHaixia: 'Thầy Nghê nói Tham Lang là sao đa tài đa nghệ nhất, đào hoa nặng nhất. Tham Lang hóa Lộc nhập Mệnh thì sức hút tỏa khắp, ai gặp cũng mến. Tham Lang là sao phát muộn, từ trung niên trở đi mới thật sự phát đạt. Tham Lang ở Dần, Thân nhập miếu là tốt nhất, đào hoa vượng, tài nghệ vượt trội; hóa Lộc thì tài vận đại phát, nhưng nếu gặp Không Kiếp thì cả đời nhiều sóng gió, khó tụ tài.',
    classical: '古诀：「贪狼发福亨通，多才多艺，桃花最重；然难过三十岁，晚发者众。落陷遇煞反吉，此系贪狼落陷之理。」南北山人注：「贪狼守命，遇吉则福禄多寿，发福亨通；但久后不得善终，故宜修身养德，方可善终。」',
    bestPalace: 'Cung Mệnh (hóa Lộc), cung Phúc Đức, cung Thiên Di',
    worstPalace: 'Cung Tật Ách',
    career: 'Nghệ thuật, giải trí, quan hệ công chúng, kinh doanh bán hàng, phong thủy ngũ thuật; dựa vào quan hệ và tài nghệ, thuộc kiểu đa tài',
    relationship: 'Đào hoa cực vượng, tình cảm đa dạng; nên kết hôn muộn, sau khi cưới cần tiết chế đào hoa mới bạc đầu giai lão',
    wealth: 'Kiếm tiền nhờ quan hệ và tài nghệ, tài vận từ trung vãn niên mới vững; hóa Lộc thì tiền vào rộng đường, thời trẻ nên giữ ổn định',
    health: 'Thuộc Mộc (kiêm Thủy), chú ý gan, thận. Đào hoa quá vượng dễ hao tổn tinh lực, nên tiết chế, điều dưỡng',
  },
  '巨门': {
    niHaixia: 'Thầy Nghê cho rằng Cự Môn là sao khẩu thiệt thị phi, nhưng hóa Lộc, hóa Quyền thì chuyển cát, thành cách kiếm tiền bằng tài ăn nói. Cự Môn tọa Mệnh đa nghi, giỏi biện luận, hợp làm luật sư, giáo viên, bán hàng. Cự Môn kỵ nhất hóa Kỵ, chủ khẩu thiệt thị phi không dứt, thậm chí dẫn đến kiện tụng. Cự Môn ở Tý, Ngọ khá tốt, ăn nói giỏi, chủ lập thân bằng lời nói.',
    classical: '古诀：「巨门为暗曜，主口舌是非；化禄权则转为以口才谋生，主富贵。」南北山人注：「巨门守命，逢化禄权，以口舌为业者大吉；化忌则口舌连累，官司缠身，需谨慎言语。」',
    bestPalace: 'Cung Quan Lộc (hóa Lộc, Quyền), cung Mệnh (Tý, Ngọ)',
    worstPalace: 'Cung Phu Thê, cung Tật Ách (hóa Kỵ)',
    career: 'Luật sư, giáo viên, bán hàng, dẫn chương trình, chuyên gia đàm phán; tài ăn nói là năng lực cạnh tranh cốt lõi',
    relationship: 'Đa nghi đa lự, dễ nghĩ quá nhiều; giao tiếp là chìa khóa của hôn nhân, cần chọn người bạn đời kiên nhẫn',
    wealth: 'Kiếm tiền nhờ tài ăn nói và chuyên môn; hóa Lộc thì tài vận khá tốt, hóa Kỵ đề phòng tranh chấp tài chính, liên lụy khẩu thiệt',
    health: 'Thuộc Thủy, chú ý thận, tai, khoang miệng. Lo nghĩ nhiều dễ hại thân, nên học cách thư giãn, giảm áp lực',
  },
  '天相': {
    niHaixia: 'Thầy Nghê nói Thiên Tướng là sao ấn thụ, phụ trách việc hành chính, sự vụ. Người Thiên Tướng tọa Mệnh làm việc đúng mực khuôn phép, hợp công chức hành chính. Thiên Tướng cần có sao mạnh phối hợp mới phát huy, một mình tọa Mệnh thì khá bình thường. Thiên Tướng thích nhất có Liêm Trinh đi cùng, thành cách Liêm Tướng, có thể nắm quyền hành chính lớn; sợ nhất gặp Phá Quân, thành cách "hình kỵ giáp ấn", chủ hung hiểm.',
    classical: '古诀：「天相为印绶之星，主行政庶务；廉相同宫，化凶为吉，掌行政大权。」南北山人注：「天相守命，中规中矩，适合公职；得廉贞相配，可成国家栋梁；破军同守，则刑克难免。」',
    bestPalace: 'Cung Quan Lộc, cung Mệnh (đi cùng Liêm Trinh)',
    worstPalace: 'Cung Tài Bạch, cung Mệnh (đi cùng Phá Quân thì thành hình kỵ giáp ấn)',
    career: 'Công chức, quản lý hành chính, thư ký, trợ lý; giỏi vai trò hỗ trợ, cần sao mạnh dẫn đường',
    relationship: 'Tình cảm ổn định, trung hậu thật thà, là người bạn đời tốt, nhưng cần đối phương định hướng',
    wealth: 'Tài vận bình ổn, tích lũy nhờ lương, không hợp đầu tư mạo hiểm; quản lý tài chính kiểu giữ thành là tốt nhất',
    health: 'Thuộc Thủy, chú ý thận, hệ bạch huyết. Thể chất trung bình, nên duy trì thói quen sinh hoạt điều độ',
  },
  '天梁': {
    niHaixia: 'Thầy Nghê cho rằng Thiên Lương là ấm tinh, có thể che chở người khác, cũng đại diện cho y dược, tôn giáo. Người Thiên Lương tọa Mệnh có duyên với bề trên, thời trẻ nhiều gian truân, về già hưởng phúc. Thiên Lương sợ nhất hóa Kỵ, đại diện bề trên hoặc sức khỏe có vấn đề. Thiên Lương đồng cung với Thái Dương là tốt nhất — nhật nguyệt tịnh minh, quý nhân che chở, cả đời có quý nhân giúp đỡ, cuối cùng được bình an.',
    classical: '古诀：「天梁为荫星，主庇荫保护；坐命者有长辈缘，早年受磨练，晚年享清福。」南北山人注：「天梁守命，须逢吉星方能发达；遇太阳同宫，日月并明，主贵显，一生多贵人相助。」',
    bestPalace: 'Cung Mệnh, cung Phụ Mẫu, cung Phúc Đức',
    worstPalace: 'Cung Mệnh (khi hóa Kỵ), cung Tài Bạch',
    career: 'Y tế, tôn giáo, pháp luật, công tác xã hội, từ thiện; thích giúp người, có tấm lòng che chở mọi người',
    relationship: 'Tình cảm thường với người chênh lệch tuổi khá nhiều, hoặc duyên đến muộn; cần kiên nhẫn chờ đợi mới gặp lương duyên',
    wealth: 'Tài vận nhờ quý nhân giúp đỡ, thời trẻ tài vận không tốt, về già mới vững chắc; nên giữ, không nên xông pha',
    health: 'Thuộc Thổ, chú ý tỳ vị, xương cốt. Cần coi trọng chăm sóc sức khỏe tuổi già, nên phòng ngừa, điều dưỡng sớm',
  },
  '七杀': {
    niHaixia: 'Thầy Nghê nói Thất Sát là sao tướng quân, quyết đoán, xông xáo mạnh mẽ, nhưng mang tính cô khắc. Thất Sát tọa Mệnh phải có phụ tinh hóa giải tính cô, nếu không thì duyên lục thân mỏng. Thất Sát đồng cung Vũ Khúc là cách "tướng tài", rất tốt. Thất Sát sợ nhất "trúc la tam hạn" (Kình, Đà, Hỏa, Linh cùng chiếu), chủ đại hung, phải đề phòng tai nạn. Thất Sát hóa Lộc lại thành cát, có thể thành bậc đại tướng chi tài.',
    classical: '古诀：「七杀为将军之星，果决冲劲强；守命者孤克性重，六亲缘薄。」南北山人注：「七杀守命，三合吉聚则大贵；遇竹罗三限（羊陀火铃），主大凶，防意外之灾，防刑克。」',
    bestPalace: 'Cung Mệnh (có phụ tinh), cung Quan Lộc',
    worstPalace: 'Cung Phu Thê, cung Phụ Mẫu',
    career: 'Quân đội, cảnh sát, khởi nghiệp, giao dịch tài chính, lĩnh vực tự gánh vác một phương; cần quyết định nhanh và bản lĩnh',
    relationship: 'Tình cảm cô khắc, khó tìm người hợp, cần đối tượng bao dung được cá tính mạnh; nên kết hôn muộn',
    wealth: 'Tài vận dao động lớn, có cơ hội đại phú nhưng cũng thăng trầm dữ dội; đồng cung Vũ Khúc thành cách tướng tài, đại quý',
    health: 'Thuộc Kim, chú ý phổi, đại tràng. Tính nóng nảy dễ hại thân, nên học cách kiểm soát cảm xúc và tu thân',
  },
  '破军': {
    niHaixia: 'Thầy Nghê nói Phá Quân là sao giỏi phá cũ lập mới nhất, cũng là một trong những sao cô khắc nhất. Phá Quân hóa Lộc mới trở nên tốt, đại diện phá rồi mới lập. Phá Quân tọa Mệnh thì duyên lục thân mỏng nhưng năng lực khai sáng cực mạnh. Phá Quân hợp nhất với cải cách, đổi mới; khi hóa Lộc tài vận chuyển vượng, một phá một lập, cuối cùng thành tựu sự nghiệp.',
    classical: '古诀：「破军为最能破旧立新之星，坐命者孤克，六亲缘薄，然开创能力超强；化禄后破而后立，可成大业。」南北山人注：「破军守命，一生多波折；化禄者，破财之后方能重建，财运终归好转，主晚年成就。」',
    bestPalace: 'Cung Quan Lộc (hóa Lộc), cung Thiên Di',
    worstPalace: 'Cung Phu Thê, cung Phụ Mẫu',
    career: 'Sự nghiệp khai sáng, quân đội, cảnh sát, cải cách, quản lý thay đổi; hợp công việc tiên phong không ngừng mở lĩnh vực mới',
    relationship: 'Tình cảm nhiều sóng gió, hợp tan bất định, duyên lục thân mỏng; cần chọn người bạn đời độc lập, bao dung',
    wealth: 'Tài vận thăng trầm lớn, hóa Lộc thì chuyển tốt; chỉ giữ thì tài lui, phải không ngừng mở cục diện mới mới tích được tài',
    health: 'Thuộc Thủy, chú ý thận, bàng quang, hệ sinh dục. Thể chất lên xuống thất thường, nên duy trì thói quen vận động đều đặn',
  },
};

// Phụ tinh / sát tinh: phần giải thích đã dịch; câu cổ quyết giữ nguyên văn.
const MINOR_STAR_DETAIL: Record<string, { text: string; quote: string }> = {
  '文昌': { text: 'Văn Xương nhập cung chủ học hành thi cử thuận lợi, giấy tờ ấn tín có lợi, hợp làm công việc liên quan đến chữ nghĩa.', quote: '「文昌科甲，主文章显达，逢考必第。」' },
  '文曲': { text: 'Văn Khúc nhập cung chủ tài nghệ xuất chúng, ăn nói giỏi, giỏi diễn đạt, thiên phú nghệ thuật mạnh.', quote: '「文曲为才艺之星，能文能武，口才胜人。」' },
  '左辅': { text: 'Tả Phụ nhập cung chủ được quý nhân giúp đỡ, có người nâng đỡ; việc thuộc cung này nhận được sự ủng hộ thiện ý.', quote: '「左辅为助力之星，坐命则贵人多，逢凶化吉。」' },
  '右弼': { text: 'Hữu Bật nhập cung chủ được quý nhân giúp đỡ, phần nhiều là quý nhân nữ; việc thuộc cung này có người hỗ trợ.', quote: '「右弼为阴助之星，多女性贵人，化险为夷。」' },
  '天魁': { text: 'Thiên Khôi nhập cung chủ quý nhân "ban ngày", nhiều quý nhân nam, có sức gặp hung hóa cát.', quote: '「天魁为天乙贵人，逢之必有贵人扶持。」' },
  '天钺': { text: 'Thiên Việt nhập cung chủ quý nhân "ban đêm", nhiều quý nhân nữ, tăng thêm khí cát tường.', quote: '「天钺为玉堂贵人，主阴助，女贵人多。」' },
  '禄存': { text: 'Lộc Tồn nhập cung chủ giữ được tài lộc; cung này có tài khí nhưng thuộc kiểu tài vận bảo thủ.', quote: '「禄存为财禄之星，主守财有余，进财稳健。」' },
  '天马': { text: 'Thiên Mã nhập cung chủ bôn ba biến động, cầu tài trong vận động; nên chủ động tiến lên, không nên ôm cây đợi thỏ.', quote: '「天马主动，逢禄则财禄双全，动中生财。」' },
  '地空': { text: 'Địa Không nhập cung chủ việc thuộc cung này dễ có cảm giác hụt hẫng, tinh thần hao tán; nên chú ý sức khỏe tâm lý.', quote: '「地空主虚耗，入命宫者多精神迷茫，须防空想。」' },
  '地劫': { text: 'Địa Kiếp nhập cung chủ việc thuộc cung này có tổn thất bất ngờ; tiền của cần cẩn trọng, đề phòng tiểu nhân.', quote: '「地劫主劫财，入命宫者财运受损，防意外之失。」' },
  '火星': { text: 'Hỏa Tinh nhập cung chủ việc thuộc cung này nóng vội bốc đồng, cảm xúc dao động; nhưng nếu gặp Tham Lang thì lại tốt.', quote: '「火星主急燥，然遇贪狼同宫，反为火贪格，主暴发。」' },
  '铃星': { text: 'Linh Tinh nhập cung chủ việc thuộc cung này có trở ngại ngấm ngầm, đề phòng tiểu nhân sau lưng; mọi việc nên kín đáo.', quote: '「铃星主暗煞，入命者多暗中受敌，须防背后是非。」' },
  '擎羊': { text: 'Kình Dương nhập cung chủ hình khắc; việc thuộc cung này nhiều trắc trở, có tai ương huyết quang hoặc tai nạn.', quote: '「擎羊为刑克之星，入命宫者多刑克，须防意外血光。」' },
  '陀罗': { text: 'Đà La nhập cung chủ thị phi vướng thân; việc thuộc cung này dây dưa khó dứt, mọi việc nên chuẩn bị sớm.', quote: '「陀罗主是非拖延，入命宫者做事迟缓，须防纠缠不清。」' },
};

// Đặc tính sao (STAR_DESCRIPTIONS dùng khóa chữ Hán) → hiển thị tiếng Việt.
const NATURE_VI: Record<string, string> = {
  中性偏吉: 'Trung tính, thiên về cát', 吉星: 'Cát tinh', 中性: 'Trung tính', 凶中带吉: 'Trong hung có cát', 凶星: 'Hung tinh',
};
const KEYWORD_VI: Record<string, string> = {
  帝王: 'Đế vương', 尊贵: 'Tôn quý', 独立: 'Độc lập', 智慧: 'Trí tuệ', 机变: 'Cơ biến', 谋略: 'Mưu lược',
  阳刚: 'Dương cương', 官贵: 'Quan quý', 慷慨: 'Khảng khái', 财富: 'Tài phú', 刚毅: 'Cương nghị', 果断: 'Quả đoán',
  温和: 'Ôn hòa', 享福: 'Hưởng phúc', 随缘: 'Tùy duyên', 才艺: 'Tài nghệ', 刑囚: 'Hình tù', 桃花: 'Đào hoa',
  财库: 'Tài khố', 稳重: 'Điềm đạm', 保守: 'Bảo thủ', 柔美: 'Nhu mỹ', 阴柔: 'Âm nhu', 欲望: 'Dục vọng',
  多才: 'Đa tài', 口舌: 'Khẩu thiệt', 是非: 'Thị phi', 善辩: 'Giỏi biện luận', 辅佐: 'Phò tá', 行政: 'Hành chính',
  印绶: 'Ấn thụ', 荫护: 'Che chở', 医药: 'Y dược', 长辈: 'Bề trên', 将星: 'Tướng tinh', 果决: 'Quyết đoán',
  孤克: 'Cô khắc', 开创: 'Khai sáng', 变动: 'Biến động', 破坏: 'Phá cách',
};

const levelConfig = {
  major: { label: 'Chính tinh', color: 'text-amber-400 border-amber-500/30 bg-amber-500/10' },
  lucky: { label: 'Cát tinh', color: 'text-sky-400 border-sky-500/30 bg-sky-500/10' },
  sha:   { label: 'Sát tinh', color: 'text-red-400 border-red-500/30 bg-red-500/10' },
  minor: { label: 'Tạp tinh', color: 'text-slate-400 border-slate-500/25 bg-slate-500/10' },
};

const siHuaColors: Record<string, string> = {
  '禄': 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
  '权': 'text-blue-400 bg-blue-500/10 border-blue-500/30',
  '科': 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30',
  '忌': 'text-red-400 bg-red-500/10 border-red-500/30',
};

export default function StarDetailPanel({ star, palaceName, onClose }: StarDetailPanelProps) {
  const desc = star ? STAR_DESCRIPTIONS[star.name] : null;
  const detail = star ? STAR_DETAIL[star.name] : null;
  const typeConfig = star ? levelConfig[star.type] : null;
  const minor = star && !detail && star.type !== 'major' ? MINOR_STAR_DETAIL[star.name] : null;

  return (
    <AnimatePresence>
      {star && (
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 20 }}
          transition={{ duration: 0.2 }}
          className="card-glass rounded-xl overflow-hidden"
        >
          {/* 标题栏 */}
          <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: '1px solid var(--t-border)' }}>
            <div className="flex items-center gap-2">
              <span className="text-xl font-bold" style={{ color: 'var(--t-gold)' }}>{starName(star.name)}</span>
              {typeConfig && (
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full border ${typeConfig.color}`}>
                  {typeConfig.label}
                </span>
              )}
              {star.siHua && (
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full border font-medium ${siHuaColors[star.siHua] || ''}`}>
                  Hóa {sihuaName(star.siHua)}
                </span>
              )}
            </div>
            <button onClick={onClose} aria-label="Đóng" title="Đóng" className="transition-colors text-lg leading-none" style={{ color: 'var(--t-faint)' }}>×</button>
          </div>

          <div className="p-4 space-y-4 overflow-y-auto max-h-[560px]">
            {/* 基本信息 */}
            {desc && (
              <div className="flex flex-wrap gap-1.5">
                {([
                  { text: `Ngũ hành · ${term(desc.element)}` },
                  { text: `Tính chất · ${NATURE_VI[desc.nature] ?? desc.nature}` },
                  ...(palaceName ? [{ text: `Vị trí · cung ${palaceVi(palaceName)}` }] : []),
                  ...(star.brightness
                    ? [star.brightness === 'bright'
                        ? { text: 'Miếu vượng', color: '#eab308' }
                        : star.brightness === 'dim'
                          ? { text: 'Lạc hãm', color: '#ef4444' }
                          : { text: 'Bình hòa' }]
                    : []),
                ] as { text: string; color?: string }[]).map(tag => (
                  <div key={tag.text} className="text-[10px] px-2 py-1 rounded-full"
                    style={{
                      border: '1px solid var(--t-border)',
                      color: tag.color ?? 'var(--t-text2)',
                    }}>
                    {tag.text}
                  </div>
                ))}
              </div>
            )}

            {/* 关键词 */}
            {desc && (
              <div>
                <div className="text-[10px] tracking-widest mb-1.5" style={{ color: 'var(--t-faint)' }}>Đặc tính sao</div>
                <div className="flex flex-wrap gap-1.5">
                  {desc.keywords.split('·').map(k => (
                    <span key={k} className="text-[11px] px-2 py-0.5 rounded-full"
                      style={{ color: 'var(--t-gold)', border: '1px solid rgba(212,168,67,0.2)', background: 'rgba(212,168,67,0.06)' }}>
                      {KEYWORD_VI[k.trim()] ?? k.trim()}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* 古书原文 */}
            {detail && (
              <div className="rounded-xl p-3" style={{ background: 'rgba(212,168,67,0.04)', border: '1px solid rgba(212,168,67,0.12)' }}>
                <div className="text-[10px] tracking-widest mb-1.5 flex items-center gap-1" style={{ color: 'var(--t-gold)', opacity: 0.7 }}>
                  Nguyên văn cổ thư
                </div>
                <p className="text-[11px] leading-relaxed italic" style={{ color: 'var(--t-gold)', opacity: 0.8 }}>{detail.classical}</p>
                <p className="text-[9px] mt-1.5" style={{ color: 'var(--t-faint)' }}>
                  Nội dung kinh điển hiển thị nguyên văn Hán văn; bản dịch tiếng Việt sẽ bổ sung sau.
                </p>
              </div>
            )}

            {/* 倪海厦解读 */}
            {detail && (
              <>
                <div>
                  <div className="text-[10px] tracking-widest mb-1.5 flex items-center gap-1.5" style={{ color: 'var(--t-faint)' }}>
                    <span className="w-3 h-px inline-block" style={{ background: 'var(--t-border-acc)' }} />
                    Thầy Nghê Hải Hạ luận giải
                    <span className="w-3 h-px inline-block" style={{ background: 'var(--t-border-acc)' }} />
                  </div>
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--t-text2)' }}>{detail.niHaixia}</p>
                </div>

                <div className="grid grid-cols-1 gap-2">
                  {[
                    { label: 'Hướng sự nghiệp', value: detail.career, icon: '◈' },
                    { label: 'Đặc điểm tình cảm', value: detail.relationship, icon: '♡' },
                    { label: 'Phân tích tài vận', value: detail.wealth, icon: '◆' },
                    { label: 'Lưu ý sức khỏe', value: detail.health, icon: '☯' },
                  ].map(item => (
                    <div key={item.label} className="card-inner rounded-lg p-3">
                      <div className="text-[10px] mb-1 flex items-center gap-1" style={{ color: 'var(--t-faint)' }}>
                        <span>{item.icon}</span>
                        <span>{item.label}</span>
                      </div>
                      <p className="text-[11px] leading-relaxed" style={{ color: 'var(--t-text2)' }}>{item.value}</p>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="text-[10px] p-2.5 rounded-lg" style={{ border: '1px solid rgba(74,222,128,0.15)', background: 'rgba(74,222,128,0.05)' }}>
                    <div className="text-emerald-500 mb-0.5 font-medium">Cung tốt nhất</div>
                    <div className="text-emerald-500/70">{detail.bestPalace}</div>
                  </div>
                  <div className="text-[10px] p-2.5 rounded-lg" style={{ border: '1px solid rgba(248,113,113,0.15)', background: 'rgba(248,113,113,0.05)' }}>
                    <div className="text-red-500 mb-0.5 font-medium">Cung cần lưu ý</div>
                    <div className="text-red-500/70">{detail.worstPalace}</div>
                  </div>
                </div>
              </>
            )}

            {/* 辅星/煞星说明 */}
            {minor && (
              <div className="text-xs leading-relaxed space-y-1.5" style={{ color: 'var(--t-text2)' }}>
                <p>{minor.text}</p>
                <p>
                  <span style={{ color: 'var(--t-faint)' }}>Cổ quyết: </span>
                  <span className="italic" style={{ color: 'var(--t-gold)', opacity: 0.8 }}>{minor.quote}</span>
                </p>
                <p className="text-[9px]" style={{ color: 'var(--t-faint)' }}>
                  Câu cổ quyết giữ nguyên văn Hán văn; bản dịch tiếng Việt sẽ bổ sung sau.
                </p>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
