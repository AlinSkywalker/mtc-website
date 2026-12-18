import { createTheme } from '@mui/material/styles'
import type {} from '@mui/x-data-grid/themeAugmentation'
import theme from './theme'

const ink = '#131b26'
const muted = '#565e69'
const border = '#d1d9df'
const background = '#f3f7fa'
const hover = '#eaf0f5'
const accent = '#a33e16'
const selected = '#fff0e6'
const heading = { fontFamily: "'Unbounded Variable', sans-serif", fontWeight: 700, lineHeight: 1.3 }
const popup = {
  border: '1px solid ' + border,
  borderRadius: 8,
  boxShadow: '0 8px 32px #131b261a',
}

const adminTheme = createTheme(
  {
    palette: {
      primary: { main: accent, light: '#f15b00', dark: '#873312', contrastText: '#fff' },
      secondary: { main: ink },
      background: { default: background, paper: '#fff' },
      text: { primary: ink, secondary: muted },
      divider: border,
      action: { active: muted, hover, selected, focus: '#ffe2cd' },
      error: { main: '#be123c' },
      success: { main: '#166447' },
      DataGrid: { bg: '#fff', headerBg: '#edf2f5', pinnedBg: '#fff' },
    },
    shape: { borderRadius: 6 },
    typography: {
      fontFamily: "'IBM Plex Sans', sans-serif",
      h1: { ...heading, fontSize: '2rem' },
      h2: { ...heading, fontSize: '1.75rem' },
      h3: { ...heading, fontSize: '1.5rem' },
      h4: { ...heading, fontSize: '1.375rem' },
      h5: { ...heading, fontSize: 'clamp(1.0625rem, 2vw, 1.25rem)' },
      h6: { fontWeight: 600, fontSize: '1.0625rem', lineHeight: 1.4 },
      button: { textTransform: 'none', fontWeight: 600, letterSpacing: 'normal' },
    },
    components: {
      MuiAppBar: {
        defaultProps: { elevation: 0, color: 'default' },
        styleOverrides: {
          root: { color: ink, backgroundColor: '#fff', borderBottom: '1px solid ' + border },
        },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          sizeMedium: { minHeight: 40 },
          sizeLarge: { minHeight: 46 },
          sizeSmall: { minHeight: 30 },
          containedPrimary: {
            color: ink,
            backgroundColor: '#f15b00',
            '&:hover': { backgroundColor: '#ff792b' },
          },
          outlinedPrimary: {
            borderColor: border,
            '&:hover': { backgroundColor: selected, borderColor: accent },
          },
        },
      },
      MuiCard: {
        defaultProps: { variant: 'outlined' },
        styleOverrides: { root: { borderRadius: 8 } },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            backgroundColor: '#fff',
            '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: muted },
          },
          notchedOutline: { borderColor: '#a5b1bd' },
        },
      },
      MuiCheckbox: { styleOverrides: { root: { '&.Mui-checked': { color: accent } } } },
      MuiTabs: { styleOverrides: { indicator: { backgroundColor: '#f15b00', height: 3 } } },
      MuiTab: {
        styleOverrides: {
          root: {
            color: muted,
            '&.Mui-selected': { color: ink },
            '&:hover': { backgroundColor: background },
          },
        },
      },
      MuiMenu: { styleOverrides: { paper: popup, list: { padding: 6 } } },
      MuiMenuItem: {
        styleOverrides: { root: { borderRadius: 5, fontSize: 14, fontWeight: 500, minHeight: 38 } },
      },
      MuiAutocomplete: { styleOverrides: { paper: popup } },
      MuiDialog: {
        styleOverrides: {
          paper: { borderRadius: 10, boxShadow: '0 16px 56px #131b2626' },
          root: { '& .MuiBackdrop-root': { backgroundColor: '#131b2687' } },
        },
      },
      MuiDialogTitle: {
        styleOverrides: {
          root: { ...heading, fontSize: '1.125rem', borderBottom: '1px solid ' + border },
        },
      },
      MuiDialogContent: {
        styleOverrides: { root: { '.MuiDialogTitle-root + &&': { paddingTop: 20 } } },
      },
      MuiDialogActions: {
        styleOverrides: {
          root: {
            padding: '14px 20px',
            backgroundColor: background,
            borderTop: '1px solid ' + border,
            flexWrap: 'wrap',
            rowGap: 8,
          },
        },
      },
      MuiTableCell: {
        styleOverrides: { head: { backgroundColor: '#edf2f5', fontWeight: 600 } },
      },
      MuiDataGrid: {
        styleOverrides: {
          root: { borderColor: border, borderRadius: 8, fontSize: 14 },
          columnHeaderTitle: { fontWeight: 600, color: ink },
          columnSeparator: { color: border },
          cell: { borderColor: '#e4eaef' },
          row: {
            '&.Mui-selected': {
              backgroundColor: selected,
              '&:hover': { backgroundColor: '#ffe2cd' },
            },
          },
          footerContainer: { backgroundColor: background, borderColor: border },
        },
      },
    },
  },
  { components: theme.components },
)

export default adminTheme
