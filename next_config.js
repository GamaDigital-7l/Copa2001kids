/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    appDir: true,
  },
  images: {
    domains: [
      'firebasestorage.googleapis.com',
      'storage.googleapis.com',
    ],
    unoptimized: true, // Para export estático no Firebase Hosting
  },
  // Para deploy no Vercel (padrão)
  output: process.env.BUILD_STANDALONE ? 'standalone' : undefined,
  // Para export estático no Firebase Hosting
  trailingSlash: true,
  distDir: process.env.BUILD_FOR_FIREBASE ? 'out' : '.next',
  
  async headers() {
    return [
      {
        // Aplicar headers de segurança
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin',
          },
        ],
      },
      {
        // Headers específicos para arquivos de mídia
        source: '/api/(.*)',
        headers: [
          {
            key: 'Access-Control-Allow-Origin',
            value: '*',
          },
          {
            key: 'Access-Control-Allow-Methods',
            value: 'GET, POST, PUT, DELETE, OPTIONS',
          },
          {
            key: 'Access-Control-Allow-Headers',
            value: 'Content-Type, Authorization',
          },
        ],
      },
    ];
  },
  
  webpack: (config, { dev, isServer }) => {
    // Otimizações para html2canvas e jsPDF
    config.resolve.fallback = {
      ...config.resolve.fallback,
      canvas: false,
      fs: false,
    };
    
    // Melhorar performance em desenvolvimento
    if (dev && !isServer) {
      config.watchOptions = {
        poll: 1000,
        aggregateTimeout: 300,
      };
    }
    
    return config;
  },
  
  env: {
    CUSTOM_KEY: 'carteirinhas-app',
  },
};

module.exports = nextConfig;