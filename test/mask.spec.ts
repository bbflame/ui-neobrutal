import { describe, expect, it } from 'vitest'
import { applyMask, caretFromDigits, countMaskDigits, parseMask, stripMask } from '../src/utils/mask'

const PHONE = '+7 (###) ###-##-##'
const CARD = '#### #### #### ####'

describe('parseMask', () => {
  it('reads digits, optional digits and literals', () => {
    expect(parseMask('#?#-')).toEqual([
      { type: 'digit', optional: false },
      { type: 'digit', optional: true },
      { type: 'literal', char: '-' },
    ])
  })
})

describe('applyMask', () => {
  it('formats digits and adds literals only before a following digit', () => {
    expect(applyMask('', PHONE)).toBe('')
    expect(applyMask('9', PHONE)).toBe('+7 (9')
    expect(applyMask('916', PHONE)).toBe('+7 (916')
    expect(applyMask('9161', PHONE)).toBe('+7 (916) 1')
    expect(applyMask('9161234567', PHONE)).toBe('+7 (916) 123-45-67')
  })

  it('formats a card number', () => {
    expect(applyMask('42424242', CARD)).toBe('4242 4242')
  })
})

describe('stripMask', () => {
  it('returns the digits typed into the mask', () => {
    expect(stripMask('+7 (916) 123-45-67', PHONE)).toBe('9161234567')
  })

  it('does not count digits of the literal prefix', () => {
    expect(stripMask('+7 (', PHONE)).toBe('')
    expect(stripMask('+7', PHONE)).toBe('')
  })

  it('drops the prefix digits from a pasted full number', () => {
    expect(stripMask('+79161234567', PHONE)).toBe('9161234567')
    expect(stripMask('79161234567', PHONE)).toBe('9161234567')
  })

  it('keeps a short value that starts like the prefix', () => {
    expect(stripMask('7', PHONE)).toBe('7')
  })

  it('cuts digits beyond the mask capacity', () => {
    expect(stripMask('4242 4242 4242 4242 99', CARD)).toBe('4242424242424242')
  })

  it('ignores letters', () => {
    expect(stripMask('12ab34', CARD)).toBe('1234')
  })
})

describe('caret helpers', () => {
  it('counts digits before the caret', () => {
    expect(countMaskDigits('+7 (91', PHONE)).toBe(2)
    expect(countMaskDigits('+7', PHONE)).toBe(0)
  })

  it('places the caret right after the n-th digit', () => {
    const masked = '+7 (916) 123-45-67'
    expect(caretFromDigits(masked, 3, PHONE)).toBe(7)
    expect(caretFromDigits(masked, 4, PHONE)).toBe(10)
    expect(caretFromDigits(masked, 10, PHONE)).toBe(masked.length)
  })

  it('places the caret after the prefix when no digits precede it', () => {
    expect(caretFromDigits('+7 (916', 0, PHONE)).toBe(4)
  })
})
