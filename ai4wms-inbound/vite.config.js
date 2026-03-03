import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import federation from '@originjs/vite-plugin-federation'
import { resolve } from 'path'

export default defineConfig({
  plugins: [
    react(),
    federation({
      name: 'inboundApp',
      filename: 'remoteEntry.js',
      exposes: {
        './ChangePassword': './src/components/ChangePasswordForm.jsx'
      },
      remotes: {
        // No remotes - apps run independently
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
    port: 3001
  },
  preview: {
    port: 3001
  },
  build: {
    target: 'esnext',
    minify: false,
    cssCodeSplit: false
  }
})
