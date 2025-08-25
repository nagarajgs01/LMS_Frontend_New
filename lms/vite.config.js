// import { defineConfig } from 'vite'
// import path from 'path';
// import react from '@vitejs/plugin-react'
// import tailwindcss from '@tailwindcss/vite'

// // https://vite.dev/config/
// export default defineConfig({
//   plugins: [react(), tailwindcss()],
//   resolve: {
import { defineConfig } from 'vite'
import path from 'path'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { src: path.resolve(__dirname, './src') },
  },
  server: {
    host: true,                   // serve on 0.0.0.0 (handy on EC2)
    port: 13008,
    allowedHosts: ['ec2.dev.xlearnedu.com'], // avoids "host not allowed" error
    proxy: {
      '/api/chat': {
        target: 'http://127.0.0.1:4100', // your backend proxy
        changeOrigin: true,
        secure: false,
        // If your proxy mounts routes at "/", uncomment:
        // rewrite: p => p.replace(/^\/api\/chat/, '')
      },
      '/api/rocketchat': {
        target: 'http://ec2.dev.xlearnedu.com:4000',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/rocketchat/, '/api/v1'),
        secure: false
      }
    }
  }
})
