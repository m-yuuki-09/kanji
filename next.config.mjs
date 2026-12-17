/** @type {import('next').NextConfig} */
export default {
  async rewrites() {
    return { beforeFiles: [{ source: '/', destination: '/app.html' }] };
  },
  async headers() {
    return [{ source: '/sw.js', headers: [{ key: 'Cache-Control', value: 'no-cache' }] }];
  },
};
