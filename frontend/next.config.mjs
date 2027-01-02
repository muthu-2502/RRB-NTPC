/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return [
      { source: '/api/:path*', destination: `${process.env.BACKEND_URL || 'https://rrb-ntpc-6l3r.vercel.app'}/api/:path*` },
      { source: '/dashboard', destination: '/' },
      { source: '/syllabus', destination: '/?tab=syllabus' },
      { source: '/schedule', destination: '/?tab=schedule' },
      { source: '/formulas', destination: '/?tab=formulas' },
      { source: '/favorites', destination: '/?tab=favorites' },
      { source: '/quiz', destination: '/?tab=quiz' },
      { source: '/mock', destination: '/?tab=mock' },
      { source: '/pyq', destination: '/?tab=pyq' },
      { source: '/users', destination: '/?tab=users' },
      { source: '/settings', destination: '/?tab=settings' },
    ];
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: "frame-src 'self' blob: data: https://learnwithanil.in https://www.youtube.com *.youtube.com;",
          },
        ],
      },
    ];
  },
};
export default nextConfig;
