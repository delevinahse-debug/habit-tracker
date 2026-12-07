import { createTheme } from '@mantine/core'
import type { MantineColorsTuple } from '@mantine/core'
import type { CSSProperties } from 'react'

// Cool Pastel: палитра из DESIGN.md, 10 оттенков на цвет — требование Mantine.
// 6-й оттенок основной, 7-й используется для ховера, 0-й — для light-вариантов.
const brand: MantineColorsTuple = [
  '#F4F6F7',
  '#E9EDEF',
  '#D6DDE1',
  '#B8C2C8',
  '#8F9BA2',
  '#66727A',
  '#141719',
  '#000000',
  '#000000',
  '#000000',
]

const danger: MantineColorsTuple = [
  '#FDEBEA',
  '#FAD6D4',
  '#F2AEAA',
  '#E8847E',
  '#D95A53',
  '#C63D35',
  '#B3261E',
  '#931C16',
  '#731410',
  '#560E0A',
]

const fontFamily =
  "'Manrope Variable', Manrope, -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Helvetica Neue', Arial, sans-serif"

export const theme = createTheme({
  fontFamily,
  primaryColor: 'brand',
  primaryShade: 6,
  defaultRadius: 'md',
  fontSizes: {
    xs: '12px',
    sm: '14px',
    md: '16px',
    lg: '18px',
    xl: '22px',
  },
  headings: {
    fontFamily,
    fontWeight: '600',
    sizes: {
      h1: { fontSize: '40px', lineHeight: '1.05', fontWeight: '600' },
      h2: { fontSize: '22px', lineHeight: '1.2', fontWeight: '600' },
    },
  },
  radius: {
    xs: '4px',
    sm: '8px',
    md: '16px',
    lg: '24px',
    xl: '32px',
  },
  colors: { brand, danger },
  shadows: {
    xs: '0 1px 2px rgba(20, 23, 25, 0.06), 0 8px 24px rgba(20, 23, 25, 0.05)',
    sm: '0 1px 2px rgba(20, 23, 25, 0.06), 0 8px 24px rgba(20, 23, 25, 0.05)',
    md: '0 1px 2px rgba(20, 23, 25, 0.06), 0 8px 24px rgba(20, 23, 25, 0.05)',
    lg: '0 4px 8px rgba(20, 23, 25, 0.08), 0 24px 64px rgba(20, 23, 25, 0.2)',
    xl: '0 4px 8px rgba(20, 23, 25, 0.08), 0 24px 64px rgba(20, 23, 25, 0.2)',
  },
  components: {
    Button: {
      defaultProps: { radius: 'xl', size: 'lg' },
      styles: { root: { height: 44, paddingInline: 20, fontWeight: 500 } },
    },
    Checkbox: {
      defaultProps: { radius: 'xl', size: 'xl' },
      styles: { input: { borderWidth: 2 } },
    },
    TextInput: {
      defaultProps: { radius: 'sm' },
      styles: {
        input: {
          height: 44,
          '--input-bd': 'var(--color-control-border)',
        } as CSSProperties,
      },
    },
    Modal: {
      defaultProps: { radius: 'lg', padding: 24, centered: true, withCloseButton: false },
    },
    Paper: {
      defaultProps: { radius: 'md' },
    },
    Alert: {
      defaultProps: { radius: 'sm', variant: 'light' },
    },
    ActionIcon: {
      defaultProps: { radius: 'xl' },
    },
  },
})
