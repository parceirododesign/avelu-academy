import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' faz a pasta /dist funcionar em qualquer endereço ou subpasta.
export default defineConfig({
  base: './',
  plugins: [react()],
});
