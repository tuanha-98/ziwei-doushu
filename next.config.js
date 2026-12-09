/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['lunar-javascript'],
  // Cho phép máy khác trong mạng LAN (truy cập bằng IP nội bộ) dùng server dev. Chỉ có tác dụng khi `next dev`.
  allowedDevOrigins: ['10.*.*.*', '192.168.*.*', '172.*.*.*', '*.local'],
};

module.exports = nextConfig;
