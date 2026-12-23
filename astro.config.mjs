import { defineConfig } from "astro/config"

const siteUrl = process.env.SITE_URL || "http://localhost:5173"
const origin = new URL(siteUrl).origin
const base = process.env.SITE_BASE || "/"

export default defineConfig({
  site: origin,
  base,
  output: "static",
  build: {
    format: "directory",
    assets: "bundle"
  },
  server: {
    port: 5173
  },
  vite: {
    server: {
      cors: true
    }
  }
})
