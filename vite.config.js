import { defineConfig } from 'vite';

// Amplify sets these two while it builds. Without them the game runs in guest mode.
export default defineConfig({
  define: {
    __BACKEND_URL__: JSON.stringify(process.env.AMPLIFY_BACKEND_URL ?? ''),
    __BACKEND_KEY__: JSON.stringify(process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY ?? ''),
  },
});
