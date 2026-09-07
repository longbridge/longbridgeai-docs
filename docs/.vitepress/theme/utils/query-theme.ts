export function getQueryTheme(query: string): boolean | undefined {
  const theme = new URLSearchParams(query).get('theme')

  if (theme === 'dark') return true
  if (theme === 'light') return false

  return undefined
}
