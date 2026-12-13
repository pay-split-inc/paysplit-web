import { describe, expect, it } from 'vitest'
import { naira, percent, toBasisPoints, toKobo } from './naira'

describe('naira', () => {
  it('shows kobo as naira', () => {
    expect(naira(123456)).toBe('₦1,234.56')
    expect(naira(0)).toBe('₦0.00')
    expect(naira(-5000)).toBe('-₦50.00')
  })

  it('reads typed amounts exactly', () => {
    expect(toKobo('1,234.5')).toBe(123450)
    expect(toKobo('₦20')).toBe(2000)
    expect(toKobo('0.07')).toBe(7)
    for (const bad of ['', 'abc', '1.234', '-5', '1e3']) expect(toKobo(bad)).toBeUndefined()
  })

  it('reads and shows percentages in basis points', () => {
    expect(toBasisPoints('12.5')).toBe(1250)
    expect(toBasisPoints('100%')).toBe(10000)
    expect(toBasisPoints('x')).toBeUndefined()
    expect(percent(1250)).toBe('12.5%')
  })
})
