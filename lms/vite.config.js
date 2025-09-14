import { defineConfig } from 'vite'
import path from 'path';
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      src: path.resolve(__dirname, './src'), 
    },
  },
  server: {
    host: '0.0.0.0',
    port: 13008,
//    allowedHosts: ['ec2.dev.xlearnedu.com']
    allowedHosts: ['ec2.dev.xlearnedu.com'], // avoids "host not allowed" error
    proxy: {
      '/rcapi': {
        target: 'https://ec2.dev.xlearnedu.com:4000',
        changeOrigin: true,
        secure: false,
        rewrite: (path) => {
          const newPath = path.replace(/^\/rcapi/, '');
          console.log(`🔄 Proxy rewrite: ${path} → ${newPath}`);
          return newPath;
        },
        configure: (proxy, options) => {
          proxy.on('proxyReq', (proxyReq, req, res) => {
            console.log(`🚀 Proxy request: ${req.method} ${req.url} → ${options.target}${req.url.replace(/^\/rcapi/, '')}`);
          });
          proxy.on('proxyRes', (proxyRes, req, res) => {
            console.log(`📡 Proxy response: ${proxyRes.statusCode} for ${req.url}`);
          });
          proxy.on('error', (err, req, res) => {
            console.error(`❌ Proxy error:`, err.message);
          });
        }
      },
      '/websocket': {
        target: 'wss://ec2.dev.xlearnedu.com:4000', // WebSocket proxy
        ws: true,
        changeOrigin: true,
        secure: false
      }
    }
  }
})
