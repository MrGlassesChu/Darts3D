import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  define: {
    // This ensures that `process.env` exists in the browser, preventing "process is not defined" errors.
    // It replaces `process.env` with the object containing your environment variables.
    'process.env': JSON.stringify(process.env)
  }
});