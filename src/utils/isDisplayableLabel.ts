export function isDisplayableLabel(label: unknown): boolean {
  if (label === null || label === undefined) return false

  const text = String(label).trim()

  if (!text) return false

  return Number.isNaN(Number(text))
}
