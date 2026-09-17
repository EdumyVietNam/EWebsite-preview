import { describe, expect, it } from 'vitest'
import { ColorTokens, TypographyTokens } from '@/shared/constants'

describe('design tokens', () => {
  it('keeps semantic colors linked to their primitive palettes', () => {
    expect(ColorTokens.background.primary).toBe(ColorTokens.neutral[0])
    expect(ColorTokens.background.secondary).toBe(ColorTokens.neutral[50])
    expect(ColorTokens.surface.active).toBe(ColorTokens.primary[50])
    expect(ColorTokens.text.primary).toBe(ColorTokens.neutral[900])
    expect(ColorTokens.border.focus).toBe(ColorTokens.primary[500])
    expect(ColorTokens.background.overlay).toBe('rgb(15 23 42 / 40%)')
  })

  it('matches the heading typography scale', () => {
    expect(TypographyTokens.heading).toEqual({
      h1: { fontSize: 56, lineHeight: 61.6, fontWeight: 700 },
      h2: { fontSize: 48, lineHeight: 52.8, fontWeight: 700 },
      h3: { fontSize: 40, lineHeight: 44, fontWeight: 700 },
      h4: { fontSize: 32, lineHeight: 35.2, fontWeight: 700 },
      h5: { fontSize: 24, lineHeight: 26.4, fontWeight: 700 },
      h6: { fontSize: 20, lineHeight: 22, fontWeight: 700 },
    })
  })

  it('provides regular and bold variants for every body size', () => {
    expect(TypographyTokens.body).toEqual({
      large: {
        regular: { fontSize: 20, lineHeight: 28, fontWeight: 400 },
        bold: { fontSize: 20, lineHeight: 28, fontWeight: 700 },
      },
      medium: {
        regular: { fontSize: 18, lineHeight: 25.2, fontWeight: 400 },
        bold: { fontSize: 18, lineHeight: 25.2, fontWeight: 700 },
      },
      normal: {
        regular: { fontSize: 16, lineHeight: 22.4, fontWeight: 400 },
        bold: { fontSize: 16, lineHeight: 22.4, fontWeight: 700 },
      },
      small: {
        regular: { fontSize: 14, lineHeight: 19.6, fontWeight: 400 },
        bold: { fontSize: 14, lineHeight: 19.6, fontWeight: 700 },
      },
    })
  })
})
