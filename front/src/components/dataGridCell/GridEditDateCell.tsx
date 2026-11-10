import { type GridColDef, GRID_DATE_COL_DEF, GRID_DATETIME_COL_DEF, useGridApiContext, type GridRowId } from '@mui/x-data-grid'
import { DatePicker } from '@mui/x-date-pickers/DatePicker'
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker'
import InputBase from '@mui/material/InputBase'
import { styled } from '@mui/material/styles'
import { format, parseISO } from 'date-fns'

export const dateColumnType = {
  ...GRID_DATE_COL_DEF,
  resizable: false,
  renderEditCell: (params: { id: unknown; field: string; value: string; colDef: GridColDef; row: Record<string, unknown> }) => {
    return <GridEditDateCell {...params} />
  },
  valueFormatter: (value: Date | null | undefined) => {
    if (value) {
      return format(value, 'dd.MM.yyyy')
    }
    return null
  },
} as unknown as GridColDef

export const dateTimeColumnType = {
  ...GRID_DATETIME_COL_DEF,
  resizable: false,
  renderEditCell: (params: { id: unknown; field: string; value: string; colDef: GridColDef; row: Record<string, unknown> }) => {
    return <GridEditDateCell {...params} />
  },
  valueFormatter: (value: Date | null | undefined) => {
    if (value) {
      return format(value, 'dd.MM.yyyy HH:mm')
    }
    return null
  },
} as unknown as GridColDef

const GridEditDateInput = styled(InputBase)({
  fontSize: 'inherit',
  padding: '0 9px',
})

function WrappedGridEditDateInput(props: { InputProps?: Record<string, unknown>; focused?: boolean;[key: string]: unknown }) {
  const { InputProps, focused, ...other } = props
  return (
    <GridEditDateInput
      fullWidth
      {...InputProps}
      {...other}
    />
  )
}

function dateIsValid(date: Date | null | undefined): boolean {
  return date instanceof Date && !isNaN(date.getTime())
}

function GridEditDateCell({ id, field, value, colDef, row }: {
  id: unknown
  field: string
  value: string
  colDef: { type?: string; minDate?: string; maxDate?: string }
  row: Record<string, unknown>
}) {
  const apiRef = useGridApiContext()
  const Component = colDef.type === 'dateTime' ? DateTimePicker : DatePicker
  const handleChange = (newValue: Date | null) => {
    const dateFormat = colDef.type === 'dateTime' ? 'yyyy-MM-dd HH:mm:ss' : 'yyyy-MM-dd'
    apiRef.current.setEditCellValue({
      id: id as GridRowId,
      field,
      value: newValue ? format(newValue, dateFormat) : '',
    })
  }
  const pickerValue = parseISO(value || '')
  let minDate: Date | undefined

  if (colDef.minDate && row[colDef.minDate] && dateIsValid(row[colDef.minDate] as Date)) {
    minDate = row[colDef.minDate] as Date
  } else if (colDef.minDate && row[colDef.minDate]) {
    minDate = new Date(row[colDef.minDate] as string)
  }
  let maxDate: Date | undefined

  if (colDef.maxDate && row[colDef.maxDate] && dateIsValid(row[colDef.maxDate] as Date)) {
    maxDate = row[colDef.maxDate] as Date
  } else if (colDef.maxDate && row[colDef.maxDate]) {
    maxDate = new Date(row[colDef.maxDate] as string)
  }
  return (
    <Component
      value={pickerValue}
      onChange={handleChange}
      slots={{ textField: WrappedGridEditDateInput }}
      minDate={minDate}
      maxDate={maxDate}
    />
  )
}
