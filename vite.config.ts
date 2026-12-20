import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, type Plugin} from 'vite';
import {viteSingleFile} from 'vite-plugin-singlefile';

const VIRTUAL_SUBAPPS_ID = 'virtual:embedded-subapps';
const RESOLVED_VIRTUAL_SUBAPPS_ID = `\0${VIRTUAL_SUBAPPS_ID}`;

const SUBAPP_SOURCE_FILES: Record<string, string> = {
  'bunpou-studio': 'public/subapps/bunpou-studio.html',
  kanjikaku: 'public/subapps/kanjikaku.html',
  core2000: 'public/subapps/core2000.html',
  'jft-exam': 'public/assets/aistudio/jft-basic-offline-prep_3b6af2f4.html',
};

function embeddedSubappsPlugin(command: 'serve' | 'build'): Plugin {
  return {
    name: 'embedded-subapps-virtual-module',
    resolveId(id: string) {
      if (id === VIRTUAL_SUBAPPS_ID) {
        return RESOLVED_VIRTUAL_SUBAPPS_ID;
      }
      return null;
    },
    load(id: string) {
      if (id !== RESOLVED_VIRTUAL_SUBAPPS_ID) {
        return null;
      }
      if (command === 'serve') {
        return 'export const EMBEDDED_SUBAPPS_B64 = null;';
      }
      const rootDir = import.meta.dirname;
      const encoded: Record<string, string> = {};
      for (const [key, relPath] of Object.entries(SUBAPP_SOURCE_FILES)) {
        const absPath = path.resolve(rootDir, relPath);
        if (fs.existsSync(absPath)) {
          encoded[key] = fs.readFileSync(absPath).toString('base64');
        }
      }
      return `export const EMBEDDED_SUBAPPS_B64 = ${JSON.stringify(encoded)};`;
    },
  };
}

export default defineConfig(({command}) => {
  return {
    base: command === 'serve' ? '/' : './',
    plugins: [
      react(),
      tailwindcss(),
      embeddedSubappsPlugin(command),
      ...(command === 'build'
        ? [
            viteSingleFile({
              removeViteModuleLoader: true,
              deleteInlinedFiles: true,
            }),
          ]
        : []),
    ],
    optimizeDeps: {
      include: [
        'react',
        'react-dom',
        'react-dom/client',
        'react/jsx-runtime',
        'react/jsx-dev-runtime',
        'lucide-react',
        'jszip',
        'fzstd',
        'sql.js',
      ],
    },
    build: {
      assetsInlineLimit: 100 * 1024 * 1024,
      chunkSizeWarningLimit: 100 * 1024 * 1024,
      cssCodeSplit: false,
      copyPublicDir: false,
    },
    resolve: {
      dedupe: ['react', 'react-dom', 'react/jsx-runtime', 'react/jsx-dev-runtime'],
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    server: {
      host: '0.0.0.0',
      port: 3000,
      allowedHosts: true as const,
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
    preview: {
      host: '0.0.0.0',
      port: 3000,
      allowedHosts: true as const,
    },
  };
});
