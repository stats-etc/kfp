import { ref, computed, watch } from 'vue'

export type Theme = 'light' | 'dark'

const THEME_STORAGE_KEY = 'app-theme'

// Глобальное состояние темы
const currentTheme = ref<Theme>('dark')

// Загрузка темы из localStorage при инициализации
const loadThemeFromStorage = (): Theme => {
  if (typeof window !== 'undefined') {
    const stored = localStorage.getItem(THEME_STORAGE_KEY)
    return (stored === 'dark' || stored === 'light') ? stored : 'dark'
  }
  return 'dark'
}

// Инициализация темы
currentTheme.value = loadThemeFromStorage()

export const useTheme = () => {
  const theme = computed(() => currentTheme.value)
  const isDark = computed(() => currentTheme.value === 'dark')
  const isLight = computed(() => currentTheme.value === 'light')

  const setTheme = (newTheme: Theme) => {
    currentTheme.value = newTheme
    
    // Сохранение в localStorage
    if (typeof window !== 'undefined') {
      localStorage.setItem(THEME_STORAGE_KEY, newTheme)
    }
    
    // Применение темы к документу
    applyThemeToDocument(newTheme)
  }

  const toggleTheme = () => {
    const newTheme = currentTheme.value === 'light' ? 'dark' : 'light'
    setTheme(newTheme)
  }

  const applyThemeToDocument = (theme: Theme) => {
    if (typeof document !== 'undefined') {
      const root = document.documentElement
      
      // Удаляем предыдущие классы тем
      root.classList.remove('light-theme', 'dark-theme')
      
      // Добавляем новый класс темы
      root.classList.add(`${theme}-theme`)
      
      // Устанавливаем атрибут для CSS селекторов
      root.setAttribute('data-theme', theme)
    }
  }

  // Применяем тему при инициализации
  applyThemeToDocument(currentTheme.value)

  // Следим за изменениями темы
  watch(currentTheme, (newTheme) => {
    applyThemeToDocument(newTheme)
  })

  return {
    theme,
    isDark,
    isLight,
    setTheme,
    toggleTheme
  }
}

// Экспорт для использования в других местах
export { currentTheme }