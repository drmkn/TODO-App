export type ThemePref = 'light' | 'dark' | 'system'

const THEME_KEY = 'todoapp_theme_pref'

export function getStoredThemePref(): ThemePref {
  try {
    const v = localStorage.getItem(THEME_KEY)
    if (v === 'light' || v === 'dark' || v === 'system') return v
  } catch {
    /* ignore */
  }
  return 'system'
}

export function setStoredThemePref(pref: ThemePref): void {
  try {
    localStorage.setItem(THEME_KEY, pref)
  } catch {
    /* ignore */
  }
}

export function resolveTheme(pref: ThemePref): 'light' | 'dark' {
  if (pref === 'system') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light'
  }
  return pref
}

export function applyResolvedTheme(resolved: 'light' | 'dark'): void {
  document.documentElement.dataset.theme = resolved
  document.documentElement.style.colorScheme = resolved
}
