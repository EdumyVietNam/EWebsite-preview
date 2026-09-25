const primary = {
  50: '#EFF4FF',
  100: '#DBE8FF',
  200: '#BFD3FF',
  300: '#93B4FF',
  400: '#608CFF',
  500: '#2558E5',
  600: '#1D44CD',
  700: '#1634A1',
  800: '#122A7F',
  900: '#0E1F5A',
} as const

const secondary = {
  50: '#FFF0ED',
  100: '#FFDFD6',
  200: '#FFC4B5',
  300: '#FFA18A',
  400: '#FF8265',
  500: '#FF6B4A',
  600: '#E65132',
  700: '#B33A21',
  800: '#802714',
  900: '#521609',
} as const

const neutral = {
  0: '#FFFFFF',
  50: '#F8FAFC',
  100: '#F1F5F9',
  200: '#E2E8F0',
  300: '#CBD5E1',
  400: '#94A3B8',
  500: '#64748B',
  600: '#475569',
  700: '#334155',
  800: '#1E293B',
  900: '#0F172A',
  950: '#020617',
} as const

const success = {
  50: '#ECFDF5',
  100: '#D1FAE5',
  500: '#10B981',
  600: '#059669',
  700: '#047857',
} as const

const warning = {
  50: '#FFFBEB',
  100: '#FEF3C7',
  500: '#F59E0B',
  600: '#D97706',
  700: '#B45309',
} as const

const error = {
  50: '#FFF1F2',
  100: '#FFE4E6',
  500: '#F43F5E',
  600: '#E11D48',
  700: '#BE123C',
} as const

const info = {
  50: '#F0F9FF',
  100: '#E0F2FE',
  500: '#0EA5E9',
  600: '#0284C7',
  700: '#0369A1',
} as const

export const ColorTokens = {
  primary,
  secondary,
  neutral,
  success,
  warning,
  error,
  info,
  background: {
    primary: neutral[0],
    secondary: neutral[50],
    tertiary: neutral[100],
    elevated: neutral[0],
    overlay: 'rgb(15 23 42 / 40%)',
  },
  surface: {
    default: neutral[0],
    raised: neutral[0],
    card: neutral[0],
    hover: neutral[50],
    active: primary[50],
    disabled: neutral[100],
  },
  text: {
    primary: neutral[900],
    secondary: neutral[600],
    tertiary: neutral[500],
    placeholder: neutral[400],
    disabled: neutral[300],
    inverse: neutral[0],
  },
  border: {
    default: neutral[200],
    light: neutral[100],
    strong: neutral[300],
    focus: primary[500],
    divider: neutral[200],
  },
} as const

export type ColorTokens = typeof ColorTokens

const bodyStyle = (fontSize: number, lineHeight: number) => ({
  regular: { fontSize, lineHeight, fontWeight: 400 as const },
  bold: { fontSize, lineHeight, fontWeight: 700 as const },
})

export const TypographyTokens = {
  fontFamily: {
    sans: "'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif",
  },
  fontWeight: {
    regular: 400,
    bold: 700,
  },
  heading: {
    h1: { fontSize: 56, lineHeight: 61.6, fontWeight: 700 },
    h2: { fontSize: 48, lineHeight: 52.8, fontWeight: 700 },
    h3: { fontSize: 40, lineHeight: 44, fontWeight: 700 },
    h4: { fontSize: 32, lineHeight: 35.2, fontWeight: 700 },
    h5: { fontSize: 24, lineHeight: 26.4, fontWeight: 700 },
    h6: { fontSize: 20, lineHeight: 22, fontWeight: 700 },
  },
  body: {
    large: bodyStyle(20, 28),
    medium: bodyStyle(18, 25.2),
    normal: bodyStyle(16, 22.4),
    small: bodyStyle(14, 19.6),
  },
} as const

export type TypographyTokens = typeof TypographyTokens

export const ControlTokens = {
  height: {
    small: 34,
    medium: 42,
    large: 48,
  },
  borderRadius: 12,
  focusRingWidth: 3,
  paddingInline: 14,
  switch: {
    height: 24,
    heightSmall: 20,
    minWidth: 44,
    minWidthSmall: 36,
  },
} as const

export type ControlTokens = typeof ControlTokens
