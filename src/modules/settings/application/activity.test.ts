import { expect, test } from 'vitest'
import { device } from './activity'

test('a device is named from what the browser says', () => {
  const chrome =
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'
  expect(device(chrome)).toBe('Chrome on Windows')
  expect(device('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Safari/604.1')).toBe(
    'Safari on iOS',
  )
  expect(device('Mozilla/5.0 (X11; Linux x86_64; rv:133.0) Gecko/20100101 Firefox/133.0')).toBe('Firefox on Linux')
  expect(device(null)).toBe('Unknown device')
  expect(device('curl/8.0')).toBe('curl/8.0')
})
