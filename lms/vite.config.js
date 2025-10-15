import { defineConfig } from 'vite'
import { fileURLToPath, URL } from 'node:url'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: '/', // 确保静态资源路径正确
  resolve: {
    alias: {
      src: fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    host: '0.0.0.0',
    port: 13007,
    //    allowedHosts: ['ec2.dev.xlearnedu.com']
    allowedHosts: ['ec2.dev.xlearnedu.com'], // avoids "host not allowed" error
    proxy: {
      '/rcapi': {
        target: 'https://dev.chat.xlearnedu.com',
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
        target: 'wss://dev.chat.xlearnedu.com', // WebSocket proxy
        ws: true,
        changeOrigin: true,
        secure: false
      },
      // API proxies for better development performance
      '/api/courseContent': {
        target: 'https://ec2.dev.xlearnedu.com:8088',
        changeOrigin: true,
        secure: false,
        configure: (proxy, options) => {
          proxy.on('proxyReq', (proxyReq, req, res) => {
            console.log(`🔄 Course content API: ${req.method} ${req.url}`);
          });
          proxy.on('error', (err, req, res) => {
            console.error(`❌ Course content API error:`, err.message);
          });
        }
      },
      '/api/courseContentItem': {
        target: 'https://ec2.dev.xlearnedu.com:8088',
        changeOrigin: true,
        secure: false,
        configure: (proxy, options) => {
          proxy.on('proxyReq', (proxyReq, req, res) => {
            console.log(`🔄 Course content item API: ${req.method} ${req.url}`);
          });
        }
      },
      // Add a new proxy route for the full RocketChat interface
      '/rocketchat': {
        target: 'https://dev.chat.xlearnedu.com',
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/rocketchat/, ''),
        configure: (proxy, options) => {
          proxy.on('proxyRes', (proxyRes, req, res) => {
            console.log(`🚀 RocketChat proxy response: ${proxyRes.statusCode} for ${req.url}`);
            // Remove X-Frame-Options to allow iframe embedding
            delete proxyRes.headers['x-frame-options'];
            delete proxyRes.headers['X-Frame-Options'];
            // Set headers to allow iframe embedding
            proxyRes.headers['X-Frame-Options'] = 'ALLOWALL';
            // Set CORS headers for cross-origin requests
            proxyRes.headers['Access-Control-Allow-Origin'] = '*';
            proxyRes.headers['Access-Control-Allow-Methods'] = 'GET, POST, PUT, DELETE, OPTIONS';
            proxyRes.headers['Access-Control-Allow-Headers'] = '*';
          });
          proxy.on('error', (err, req, res) => {
            console.error(`❌ RocketChat proxy error:`, err.message);
          });
        }
      },
      // Proxy for Meteor static resources
      '/scripts_': {
        target: 'https://dev.chat.xlearnedu.com',
        changeOrigin: true,
        secure: false
      },
      '/meteor_runtime_config.js': {
        target: 'https://dev.chat.xlearnedu.com',
        changeOrigin: true,
        secure: false
      },
      // Proxy for Meteor JS resources with hash
      '/.*\\.js$': {
        target: 'https://dev.chat.xlearnedu.com',
        changeOrigin: true,
        secure: false,
        configure: (proxy, options) => {
          proxy.on('proxyReq', (proxyReq, req, res) => {
            if (req.url.includes('meteor_js_resource=true') || req.url.includes('scripts_') || req.url.includes('meteor_runtime_config')) {
              console.log(`🔄 Meteor resource proxy: ${req.url}`);
            }
          });
        }
      }
    }
  }
})
