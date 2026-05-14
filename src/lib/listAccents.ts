export type AccentColors = {
  accent: string
  accentHover: string
  accentPressed: string
  focusRing: string
}

const ACCENTS: Record<string, AccentColors> = {
  blue: {
    accent: '#0078d4',
    accentHover: '#106ebe',
    accentPressed: '#005a9e',
    focusRing: '#0078d4',
  },
  teal: {
    accent: '#00a4a6',
    accentHover: '#00898b',
    accentPressed: '#006c6e',
    focusRing: '#00a4a6',
  },
  green: {
    accent: '#107c10',
    accentHover: '#0e6b0e',
    accentPressed: '#0c5a0c',
    focusRing: '#107c10',
  },
  orange: {
    accent: '#ca5010',
    accentHover: '#b3470e',
    accentPressed: '#9a3f0c',
    focusRing: '#ca5010',
  },
  purple: {
    accent: '#8764b8',
    accentHover: '#7355a0',
    accentPressed: '#5f4688',
    focusRing: '#8764b8',
  },
  pink: {
    accent: '#c239b3',
    accentHover: '#a8329c',
    accentPressed: '#8e2a85',
    focusRing: '#c239b3',
  },
  red: {
    accent: '#d13438',
    accentHover: '#b92e31',
    accentPressed: '#9e282b',
    focusRing: '#d13438',
  },
}

export function accentColorsForKey(
  key: string | undefined,
): AccentColors | null {
  if (!key || key === 'default') return null
  return ACCENTS[key] ?? null
}
