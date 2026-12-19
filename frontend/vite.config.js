import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(),
  tailwindcss()],
  preview: {
    // Permite que "vite preview" acepte cualquier dominio (uso opcional;
    // en Vercel se sirve el resultado de "vite build" directamente).
    host: true,
    allowedHosts: true,
  },
})
