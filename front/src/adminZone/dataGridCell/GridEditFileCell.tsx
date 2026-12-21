import React from 'react'
import { useGridApiContext, type GridRowId, type GridColDef } from '@mui/x-data-grid'
import { Link, Grid } from '@mui/material'
import IconButton from '@mui/material/IconButton'
import DeleteIcon from '@mui/icons-material/Delete'
import { type FileColumnDef, handleDownloadFile } from './gridFileDownload'
import { GridFileCell } from './GridFileCell'

export const fileColumnType = {
  renderCell: (params: { value: string; id: GridRowId; colDef: FileColumnDef }) => {
    return <GridFileCell {...params} />
  },
  renderEditCell: (params: {
    id: GridRowId
    field: string
    value: string
    colDef: FileColumnDef
  }) => {
    return <GridEditFileCell {...params} />
  },
} as unknown as GridColDef

function GridEditFileCell({
  id,
  field,
  value,
  colDef,
}: {
  id: GridRowId
  field: string
  value: string
  colDef: FileColumnDef
}) {
  const apiRef = useGridApiContext()

  const handleFileInput = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.currentTarget.files

    apiRef.current.setEditCellValue({ id, field: colDef.fileCol, value: files })
  }
  const handleClearFile = () => {
    apiRef.current.setEditCellValue({ id, field: colDef.fileCol, value: '' })
    apiRef.current.setEditCellValue({ id, field, value: '' })
  }
  if (value) {
    return (
      <Grid container alignItems={'center'}>
        <Link
          onClick={handleDownloadFile(
            id,
            colDef.downloadApiPath,
            colDef.filePathField,
            colDef.fileNameField,
          )}
        >
          {value}
        </Link>
        <IconButton aria-label='delete' onClick={handleClearFile}>
          <DeleteIcon />
        </IconButton>
      </Grid>
    )
  }
  return (
    <Grid container alignItems={'center'}>
      <input
        type='file'
        name='file'
        onChange={handleFileInput}
        accept='.jpg,.jpeg,.png,.pdf,.doc,.docx,.xls,.xlsx'
      />
    </Grid>
  )
}
