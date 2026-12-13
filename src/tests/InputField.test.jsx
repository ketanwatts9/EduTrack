import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import InputField from '../components/InputField.jsx'

describe('InputField', () => {
  it('connects its label to the input and forwards changes', () => {
    const handleChange = vi.fn()
    render(
      <InputField
        label="Email"
        value=""
        onChange={handleChange}
        placeholder="you@example.com"
      />
    )

    const input = screen.getByLabelText('Email')
    fireEvent.change(input, { target: { value: 'student@example.com' } })

    expect(input).toBeDefined()
    expect(handleChange).toHaveBeenCalledTimes(1)
  })

  it('shows an inline validation error', () => {
    render(
      <InputField
        label="Password"
        value="short"
        onChange={() => {}}
        error="Password must be at least 6 characters"
      />
    )

    expect(screen.getByText('Password must be at least 6 characters')).toBeDefined()
  })
})
