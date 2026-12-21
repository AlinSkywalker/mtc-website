import React from 'react'
import {
  GridRowModes,
  Toolbar,
  type GridRowModesModel,
  type GridRowId,
  type GridPaginationModel,
} from '@mui/x-data-grid'
import AddIcon from '@mui/icons-material/Add'
import { Button, Grid } from '@mui/material'
import { v4 } from 'uuid'

interface TableRow {
  id: GridRowId
  isNew?: boolean
  [key: string]: unknown
}

interface DictionaryEditToolbarProps {
  setRows: React.Dispatch<React.SetStateAction<TableRow[]>>
  setRowModesModel: React.Dispatch<React.SetStateAction<GridRowModesModel>>
  defaultItem: Record<string, unknown>
  fieldToFocus?: string
  disabled?: boolean
  addButtonLabel?: string
  additionalButton?: React.ReactNode
  paginationModel: GridPaginationModel
  readOnly?: boolean
  rightPanel?: React.ReactNode
}

export const DictionaryEditToolbar = ({
  setRows,
  setRowModesModel,
  defaultItem,
  fieldToFocus,
  disabled = false,
  addButtonLabel,
  additionalButton,
  paginationModel,
  readOnly,
  rightPanel,
}: DictionaryEditToolbarProps) => {
  const handleClick = () => {
    const id = v4()
    const { pageSize, page } = paginationModel
    const newIndex = page * pageSize
    setRows((oldRows) => {
      const newRows = [...oldRows]
      newRows.splice(newIndex, 0, { ...defaultItem, id, isNew: true })
      return newRows
    })
    setRowModesModel((oldModel) => ({
      ...oldModel,
      [id]: { mode: GridRowModes.Edit, fieldToFocus: fieldToFocus },
    }))
  }

  return (
    <Toolbar>
      <Grid sx={{ flexGrow: 1 }}>
        {!readOnly && (
          <Button color='primary' startIcon={<AddIcon />} onClick={handleClick} disabled={disabled}>
            {addButtonLabel ?? 'Добавить'}
          </Button>
        )}
        {additionalButton}
      </Grid>
      {rightPanel ? <Grid>{rightPanel}</Grid> : null}
    </Toolbar>
  )
}
