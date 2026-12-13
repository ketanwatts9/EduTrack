import { describe, expect, it } from 'vitest'
import { isCardNumber, isEmail, isExpiry, required } from '../utils/validation.js'

describe('validation strategies', () => {
  it('checks required values and email format', () => {
    expect(required('', 'Email')).toBe('Email is required')
    expect(isEmail('student@example.com')).toBe('')
    expect(isEmail('not-an-email')).toBe('Enter a valid email address')
  })

  it('validates card numbers with the Luhn checksum', () => {
    expect(isCardNumber('4111 1111 1111 1111')).toBe('')
    expect(isCardNumber('4111 1111 1111 1112')).toBe('Enter a valid card number')
  })

  it('rejects invalid expiry formats', () => {
    expect(isExpiry('1/29')).toBe('Use MM/YY format')
    expect(isExpiry('13/29')).toBe('Invalid month')
  })
})
