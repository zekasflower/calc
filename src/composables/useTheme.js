import { useDark, useToggle } from '@vueuse/core'

/** Dark by default; the choice is kept in localStorage. */
export function useTheme() {
  const isDark = useDark({ storageKey: 'calc-theme', initialValue: 'dark' })
  const toggleTheme = useToggle(isDark)
  return { isDark, toggleTheme }
}
