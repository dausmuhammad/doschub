const nextConfig = {
  output: 'standalone',
  poweredByHeader: false,
  // Bound build workers on memory-constrained local and CI hosts.
  experimental: { cpus: 2 },
  serverExternalPackages: ['pg', 'pino', 'argon2'],
  async headers() {
    return [{ source: '/:path*', headers: [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'no-referrer' },
      { key: 'X-Frame-Options', value: 'DENY' },
      { key: 'Content-Security-Policy', value: "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'" },
    ] }, ...['/', '/studio/:path*', '/admin/:path*', '/account/:path*', '/login'].map(source => ({ source, headers: [{ key: 'Cache-Control', value: 'private, no-store' }] }))];
  },
};
export default nextConfig;
