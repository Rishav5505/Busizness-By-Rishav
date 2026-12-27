import type { NextConfig } from 'next';

const dev = process.env.NODE_ENV === 'development';
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'${dev ? " 'unsafe-eval'" : ''}`, // Next.js starts pages with small inline scripts
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com", // the demo websites use Google Fonts
  "font-src 'self' data: https://fonts.gstatic.com", "img-src 'self' data: blob:", "media-src 'self' data: blob:", "connect-src 'self' blob: data:", "worker-src 'self' blob:",
  "frame-src 'self' https://*.vercel.app", "frame-ancestors 'self'", "object-src 'none'", "base-uri 'self'", "form-action 'self'",
].join('; ');
const headers = [
  { key: 'Content-Security-Policy', value: csp },
  { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(self), geolocation=()' },
];
const still = [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }];

const config: NextConfig = {
  poweredByHeader: false,
  serverExternalPackages: ['@electric-sql/pglite', 'postgres'],
  experimental: { serverActions: { bodySizeLimit: '4mb' }, optimizePackageImports: ['lucide-react', '@react-three/drei'] },
  headers: async () => [{ source: '/(.*)', headers }, ...['3d', 'work', 'models', 'photos', 'voice'].map(d => ({ source: `/${d}/:file*(.webp|.jpg|.glb|.mp3)`, headers: still }))],
};
export default config;
