import { notifyRequestError } from '../../utils/asyncAction'
import React from 'react'
import { useGridApiContext, type GridRowId, type GridColDef } from '@mui/x-data-grid'
import { Checkbox } from '@mui/material'
import { GridCheckboxCell } from './GridCheckboxCell'

export const checkboxColumnType = {
  renderCell: (params: { value: boolean }) => {
    return <GridCheckboxCell {...params} />
  },
  renderEditCell: (params: { id: GridRowId; field: string; value: boolean }) => {
    return <GridEditCheckboxCell {...params} />
  },
  valueGetter: (value: unknown) => {
    return value == 0 ? false : true
  },
} as unknown as GridColDef

function GridEditCheckboxCell({
  id,
  field,
  value,
}: {
  id: GridRowId
  field: string
  value: boolean
}) {
  const apiRef = useGridApiContext()

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>, newValue: boolean) => {
    Promise.resolve(
      apiRef.current.setEditCellValue({ id, field, value: event.target.checked }),
    ).catch(notifyRequestError)
  }

  return <Checkbox checked={value} onChange={handleChange} />
}
