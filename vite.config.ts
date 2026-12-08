import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

/** Проект публикуется как https://delevinahse-debug.github.io/habit-tracker/ */
const REPO_BASE = '/habit-tracker/'

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  // В production сборка и preview используют путь проекта на GitHub Pages,
  // в dev — корень, чтобы локальный запуск оставался привычным.
  base: mode === 'production' ? REPO_BASE : '/',
  plugins: [react()],
}))
