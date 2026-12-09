export const metadata = { title: 'Chính sách quyền riêng tư · Lá số Tử Vi', description: 'Chính sách quyền riêng tư của Lá số Tử Vi' };

export default function PrivacyPage() {
  return (
    <>
      <header style={{ position: 'sticky', top: 0, zIndex: 50, background: 'var(--bg-0)', borderBottom: '1px solid var(--bdr)', padding: '14px 24px', display: 'flex', alignItems: 'center', gap: '16px' }}>
        <a href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--tx-3)', textDecoration: 'none' }}>
          <span style={{ fontSize: '16px' }}>‹</span>
          <span>Về trang chủ</span>
        </a>
        <div style={{ width: '1px', height: '20px', background: 'var(--bdr-med)' }} />
        <span style={{ fontSize: '12px', color: 'var(--ac)', letterSpacing: '0.08em' }}>Lá số Tử Vi</span>
      </header>
      <main style={{ maxWidth: 800, margin: '0 auto', padding: '60px 24px 80px', color: 'var(--tx-1)', lineHeight: 1.8 }}>
        <h1 style={{ fontSize: 28, fontWeight: 600, marginBottom: 8 }}>Chính sách quyền riêng tư</h1>
        <p style={{ fontSize: 12, color: 'var(--tx-3)', marginBottom: 32 }}>Cập nhật lần cuối: tháng 4/2026</p>

      <h2 style={{ fontSize: 18, marginTop: 32, marginBottom: 12 }}>1. Thông tin chúng tôi thu thập</h2>
      <p>Để cung cấp dịch vụ lập và giải đoán lá số Tử Vi, chúng tôi có thể thu thập các thông tin sau:</p>
      <ul style={{ paddingLeft: 24 }}>
        <li><strong>Thông tin cần thiết để lập lá số</strong>: họ tên (không bắt buộc), ngày tháng năm sinh dương lịch, giờ sinh, giới tính, kinh độ nơi sinh</li>
        <li><strong>Thông tin tài khoản (sau khi đăng ký)</strong>: số điện thoại (dùng để xác minh qua SMS và cho dịch vụ thành viên)</li>
        <li><strong>Thông tin tương tác</strong>: các lượt nhấp, lượt xem trên trang và lịch sử lá số của bạn</li>
        <li><strong>Thông tin phản hồi</strong>: đánh giá &quot;đúng / không đúng&quot; và nhận xét của bạn về nội dung giải đoán</li>
        <li><strong>Thông tin thanh toán</strong>: khi mua gói thành viên hoặc dịch vụ lẻ, giao dịch được xử lý qua bên thanh toán thứ ba (Alipay / WeChat Pay); chúng tôi không lưu số thẻ đầy đủ hay mật khẩu</li>
      </ul>

      <h2 style={{ fontSize: 18, marginTop: 32, marginBottom: 12 }}>2. Cách chúng tôi sử dụng thông tin</h2>
      <ul style={{ paddingLeft: 24 }}>
        <li>Thông tin lá số chỉ dùng cho lần giải đoán hiện tại và lịch sử lá số trong tài khoản của bạn</li>
        <li>Số điện thoại dùng để đăng ký, đăng nhập và thông báo đơn hàng</li>
        <li>Thông tin phản hồi dùng để liên tục cải thiện chất lượng nội dung mệnh lý (phân tích tổng hợp sau khi đã ẩn danh)</li>
        <li>Dữ liệu tổng hợp có thể được dùng cho nghiên cứu ngành và tối ưu nền tảng</li>
      </ul>

      <h2 style={{ fontSize: 18, marginTop: 32, marginBottom: 12 }}>3. Chia sẻ thông tin và bên thứ ba</h2>
      <p>Ngoài các trường hợp dưới đây, chúng tôi không chia sẻ thông tin cá nhân của bạn với bên thứ ba:</p>
      <ul style={{ paddingLeft: 24 }}>
        <li>Nhà cung cấp dịch vụ thanh toán (Alipay / WeChat Pay): xử lý thanh toán đơn hàng</li>
        <li>Nhà cung cấp dịch vụ SMS (ví dụ Alibaba Cloud SMS): gửi mã xác minh</li>
        <li>Nhà cung cấp dịch vụ đám mây (ví dụ Vercel / Cloudflare / Alibaba Cloud): vận hành kỹ thuật</li>
        <li>Dịch vụ AI giải đoán (ví dụ Anthropic Claude): xử lý phần giải đoán và các câu hỏi &quot;hỏi tự do&quot; của bạn (đã ẩn danh hóa)</li>
        <li>Cơ quan tư pháp hoặc cơ quan nhà nước khi có yêu cầu hợp pháp theo quy định pháp luật</li>
      </ul>

      <h2 style={{ fontSize: 18, marginTop: 32, marginBottom: 12 }}>4. Ảnh khuôn mặt và chỉ tay (Xem tướng bằng AI)</h2>
      <ul style={{ paddingLeft: 24 }}>
        <li>Khi bạn dùng tính năng Xem tướng, ảnh khuôn mặt hoặc lòng bàn tay bạn tải lên chỉ được gửi tới nhà cung cấp AI (Anthropic) để phân tích và trả kết quả.</li>
        <li>Chúng tôi <strong>không lưu trữ</strong> ảnh này trên máy chủ của mình; ảnh chỉ được xử lý tạm thời trong lúc phân tích.</li>
        <li>Việc xử lý dữ liệu phía Anthropic tuân theo chính sách quyền riêng tư và điều khoản sử dụng API của Anthropic.</li>
        <li>Vui lòng chỉ tải lên ảnh của chính bạn, hoặc ảnh của người khác khi đã được họ đồng ý.</li>
      </ul>

      <h2 style={{ fontSize: 18, marginTop: 32, marginBottom: 12 }}>5. Bảo mật thông tin</h2>
      <p>Chúng tôi áp dụng các biện pháp kỹ thuật và quản lý phổ biến trong ngành để bảo vệ thông tin của bạn (mã hóa truyền tải HTTPS, mã hóa lưu trữ cơ sở dữ liệu, kiểm soát quyền truy cập…). Tuy nhiên, xin lưu ý rằng việc truyền dữ liệu qua Internet không thể bảo đảm an toàn tuyệt đối 100%.</p>

      <h2 style={{ fontSize: 18, marginTop: 32, marginBottom: 12 }}>6. Quyền của bạn</h2>
      <ul style={{ paddingLeft: 24 }}>
        <li><strong>Tra cứu</strong>: xem toàn bộ lịch sử lá số và đơn hàng trong trang tài khoản</li>
        <li><strong>Xóa</strong>: liên hệ bộ phận hỗ trợ để xóa lá số cụ thể hoặc hủy tài khoản</li>
        <li><strong>Xuất dữ liệu</strong>: có thể yêu cầu xuất toàn bộ dữ liệu cá nhân của bạn</li>
      </ul>

      <h2 style={{ fontSize: 18, marginTop: 32, marginBottom: 12 }}>7. Cookie và lưu trữ cục bộ</h2>
      <p>Trang web sử dụng cookie / localStorage để: lưu lựa chọn giao diện sáng/tối, lịch sử lá số gần đây và trạng thái đăng nhập thành viên. Bạn có thể tắt trong cài đặt trình duyệt, nhưng một số tính năng có thể bị ảnh hưởng.</p>

      <h2 style={{ fontSize: 18, marginTop: 32, marginBottom: 12 }}>8. Người chưa thành niên</h2>
      <p>Nội dung mệnh lý trên nền tảng dành cho người dùng từ 18 tuổi trở lên. Người chưa thành niên vui lòng sử dụng khi có sự đồng ý của người giám hộ và không dùng kết quả giải đoán để đưa ra các quyết định quan trọng trong cuộc sống.</p>

      <h2 style={{ fontSize: 18, marginTop: 32, marginBottom: 12 }}>9. Thay đổi chính sách</h2>
      <p>Chính sách này có thể được cập nhật định kỳ. Các thay đổi quan trọng sẽ được thông báo rõ ràng. Việc bạn tiếp tục sử dụng đồng nghĩa với việc chấp nhận phiên bản đã cập nhật.</p>

        <p style={{ marginTop: 48, fontSize: 12, color: 'var(--tx-3)' }}>
          <a href="/terms" style={{ color: 'var(--ac)' }}>Điều khoản dịch vụ</a> · <a href="/" style={{ color: 'var(--ac)' }}>Về trang chủ</a>
        </p>
      </main>
    </>
  );
}
