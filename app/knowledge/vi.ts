import type { TopicKey } from '@/lib/ziwei/db-analysis';

/** Nhãn chủ đề tiếng Việt (khóa topic giữ nguyên như trong URL). */
export const TOPIC_LABEL_VI: Record<TopicKey, string> = {
  overview:    'Tổng quan mệnh cách',
  personality: 'Tính cách',
  love:        'Tình cảm · Hôn nhân',
  career:      'Sự nghiệp',
  wealth:      'Tài vận',
  health:      'Sức khỏe',
  family:      'Anh em · Đối tác',
  children:    'Con cái',
  move:        'Thiên di · Đi xa',
  friends:     'Giao hữu · Quý nhân',
  home:        'Điền trạch · Nhà đất',
  spirit:      'Phúc đức · Tinh thần',
  parents:     'Cha mẹ · Bề trên',
};

export const CLASSICAL_NOTE = 'Nội dung kinh điển hiển thị nguyên văn Hán văn; bản dịch tiếng Việt sẽ bổ sung sau.';
