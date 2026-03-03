import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import federation from '@originjs/vite-plugin-federation'
import { resolve } from 'path'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd());
  const port = parseInt(env.VITE_APP_PORT || '3001', 10);

  return {
    plugins: [
      react(),
      federation({
        name: 'inboundApp',
        filename: 'remoteEntry.js',
        exposes: {
          './ChangePassword': './src/components/ChangePasswordForm.jsx'
        },
        remotes: {
          // Remove dependency on main app for standalone operation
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
      port
    },
    preview: {
      port
    },
    build: {
      target: 'esnext',
      minify: false,
      cssCodeSplit: false
    }
  };
});
