import { describe, it, expect } from 'vitest'
import { isDisplayableLabel } from './isDisplayableLabel'

describe('isDisplayableLabel', () => {
  it('accepts real text labels', () => {
    expect(isDisplayableLabel('Root Target Label')).toBe(true)
  })

  it('rejects null and undefined targets', () => {
    expect(isDisplayableLabel(null)).toBe(false)
    expect(isDisplayableLabel(undefined)).toBe(false)
  })

  it('rejects blank labels', () => {
    expect(isDisplayableLabel('   ')).toBe(false)
  })

  it('rejects numeric labels, which are identifiers rather than text', () => {
    expect(isDisplayableLabel(1042)).toBe(false)
    expect(isDisplayableLabel('1042')).toBe(false)
  })
})
