import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Xem tướng mặt & chỉ tay bằng AI · Lá số Tử Vi',
  description: 'Tải ảnh khuôn mặt hoặc lòng bàn tay, AI luận theo nhân tướng học phương Đông và đối chiếu với lá số Tử Vi ("mệnh tướng đồng tham").',
  alternates: { canonical: '/tuong' },
};

export default function TuongLayout({ children }: { children: React.ReactNode }) {
  return children;
}
