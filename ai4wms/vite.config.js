import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import federation from '@originjs/vite-plugin-federation'
import { resolve } from 'path'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd());
  const inboundRemote = env.VITE_INBOUND_REMOTE || 'http://localhost:3001/assets/remoteEntry.js';
  const outboundRemote = env.VITE_OUTBOUND_REMOTE || 'http://localhost:3002/assets/remoteEntry.js';

  return {
    plugins: [
    react(),
    federation({
      name: 'ai4wms',
      exposes: {
        // Keep only what's needed for backward compatibility
        './store': './src/redux/store.js',
        './hooks': './src/redux/hooks.js',
      },
      remotes: {
        inboundApp: inboundRemote,
        outboundApp: outboundRemote
      },
      shareScope: 'default',
      shared: {
        // React core - no version requirements to avoid conflicts
        'react': { 
          singleton: true,
          requiredVersion: false,
          eager: true,
          shareScope: 'default'
        },
        'react-dom': { 
          singleton: true,
          requiredVersion: false,
          eager: true,
          shareScope: 'default'
        },
        // Redux
        'react-redux': { 
          singleton: true,
          requiredVersion: false, 
          eager: true,
          shareScope: 'default'
        },
        '@reduxjs/toolkit': { 
          singleton: true,
          requiredVersion: false,
          eager: true,
          shareScope: 'default'
        },
        // MUI and Emotion - critical for context preservation
        '@mui/material': { 
          singleton: true,
          requiredVersion: false,
          eager: true,
          shareScope: 'default'
        },
        '@mui/icons-material': { 
          singleton: true,
          requiredVersion: false,
          eager: true,
          shareScope: 'default'
        },
        '@emotion/react': { 
          singleton: true,
          requiredVersion: false,
          eager: true,
          shareScope: 'default'
        },
        '@emotion/styled': { 
          singleton: true,
          requiredVersion: false,
          eager: true,
          shareScope: 'default'
        },
        // Notistack - critical for toast functionality
        'notistack': { 
          singleton: true,
          requiredVersion: false,
          eager: true,
          shareScope: 'default'
        }
      }
    })
    ],
    resolve: {
    alias: {
      '@shared': resolve(__dirname, '../ai4wms-shared/src'),
      '@ai4wms-shared': resolve(__dirname, '../ai4wms-shared/src/components/index.js')
    }
  },
    server: {
       host: '0.0.0.0',
      port: parseInt(env.VITE_APP_PORT || '3000', 10)
    },
    preview: {
      port: parseInt(env.VITE_APP_PORT || '3000', 10)
    },
  build: {
    target: 'esnext',
    minify: false,
    cssCodeSplit: false
  }
  };
});
