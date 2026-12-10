import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Ensure built stylesheet links load before modulepreload/module scripts to prevent FOUC
function prioritizeCssPlugin() {
  return {
    name: 'prioritize-css',
    enforce: 'post',
    transformIndexHtml(html) {
      const cssLinks = [];
      const stripped = html.replace(/<link\s+rel="stylesheet"[^>]*href="\/assets\/[^"]+\.css"[^>]*>\s*/gi, (m) => {
        cssLinks.push(m.trim());
        return '';
      });
      if (cssLinks.length === 0) return html;
      return stripped.replace(/(<script\s+type="module")/i, `${cssLinks.join('\n  ')}\n  $1`);
    }
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), prioritizeCssPlugin()],
  server: {
    port: 5175,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true
      },
      '/uploads': {
        target: 'http://localhost:5000',
        changeOrigin: true
      }
    }
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('react-dom') || id.includes('/react/')) {
              return 'vendor-react';
            }
            if (id.includes('framer-motion')) {
              return 'vendor-framer';
            }
            if (id.includes('lucide-react') || id.includes('react-icons')) {
              return 'vendor-icons';
            }
            return 'vendor-libs';
          }
          if (id.includes('fullCatalog296')) {
            return 'catalog-data';
          }
        },
      },
    },
    chunkSizeWarningLimit: 600,
  },
})
