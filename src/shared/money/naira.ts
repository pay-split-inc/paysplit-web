const format = new Intl.NumberFormat('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

/** 123456 kobo is "₦1,234.56". */
export function naira(kobo: number): string {
  const sign = kobo < 0 ? '-' : ''
  return `${sign}₦${format.format(Math.abs(kobo) / 100)}`
}

/**
 * What someone typed, such as "1,234.5", in kobo. Exact: read from the digits, never
 * through a float sum. `undefined` if it isn't an amount of at most two decimals.
 */
export function toKobo(typed: string): number | undefined {
  const text = typed.replaceAll(',', '').replace(/^₦/, '').trim()
  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(text)
  if (!match) return undefined
  const kobo = Number(match[1]) * 100 + Number((match[2] ?? '').padEnd(2, '0'))
  return Number.isSafeInteger(kobo) ? kobo : undefined
}

/** 1250 basis points is "12.5%". */
export function percent(basisPoints: number): string {
  return `${basisPoints / 100}%`
}

/** "12.5" is 1250 basis points. */
export function toBasisPoints(typed: string): number | undefined {
  const match = /^(\d{1,3})(?:\.(\d{1,2}))?$/.exec(typed.replace('%', '').trim())
  if (!match) return undefined
  return Number(match[1]) * 100 + Number((match[2] ?? '').padEnd(2, '0'))
}
