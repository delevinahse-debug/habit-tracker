import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import type { Plugin } from 'vite'

/** Проект публикуется как https://delevinahse-debug.github.io/habit-tracker/ */
const REPO_BASE = '/habit-tracker/'

/**
 * GitHub Pages не позволяет задавать заголовки ответа, поэтому CSP и referrer
 * добавляются meta-тегами только в production-сборку. В dev их нет: Vite
 * вставляет inline-скрипт React Refresh, который строгая CSP заблокировала бы.
 */
const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ')

function securityMeta(): Plugin {
  return {
    name: 'security-meta',
    apply: 'build',
    transformIndexHtml() {
      return [
        {
          tag: 'meta',
          attrs: {
            'http-equiv': 'Content-Security-Policy',
            content: CONTENT_SECURITY_POLICY,
          },
          injectTo: 'head-prepend',
        },
        {
          tag: 'meta',
          attrs: { name: 'referrer', content: 'no-referrer' },
          injectTo: 'head-prepend',
        },
      ]
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  // В production сборка и preview используют путь проекта на GitHub Pages,
  // в dev — корень, чтобы локальный запуск оставался привычным.
  base: mode === 'production' ? REPO_BASE : '/',
  plugins: [react(), securityMeta()],
}))
