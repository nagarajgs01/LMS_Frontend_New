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
    port: 13010,
    //    allowedHosts: ['ec2.dev.xlearnedu.com']
    allowedHosts: [
      'dev.xlearnedu.com',
      'ec2.dev.xlearnedu.com',
      'localhost',
      '127.0.0.1',
    ], // avoids "host not allowed" error
    proxy: {
      '/rcapi': {
        target: 'https://ec2.dev.xlearnedu.com:4000',
        changeOrigin: true,
        secure: false, // ignore self-signed certificates if needed
        rewrite: (path) => path.replace(/^\/rcapi/, '/api/v1'),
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
