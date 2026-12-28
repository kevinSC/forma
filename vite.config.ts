import { defineConfig } from 'vite'

// Keep CSS readable and avoid a native minifier in the offline build.
export default defineConfig({ build: { cssMinify: false } })
