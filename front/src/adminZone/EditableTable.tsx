import React, { useState } from 'react'
import {
  DataGrid,
  GridRowEditStopReasons,
  GridRowModes,
  GridRowEditStartReasons,
  type GridRowModesModel,
  type GridRowId,
  type GridCellParams,
  type GridRowEditStartParams,
  type GridRowEditStopParams,
  type GridColDef,
  type GridRowSelectionModel,
} from '@mui/x-data-grid'
import { DictionaryEditToolbar } from './DictionaryEditToolbar'
import { EditableTableToolbar } from './EditableTableToolbar'
import EditIcon from '@mui/icons-material/Edit'
import DeleteIcon from '@mui/icons-material/DeleteOutlined'
import SaveIcon from '@mui/icons-material/Save'
import CancelIcon from '@mui/icons-material/Close'
import { GridActionsCellItem } from '@mui/x-data-grid'
import './EditableTableStyles.css'
import { useSnackbar } from 'notistack'
import { Button, Grid, Dialog, DialogTitle, DialogContent, DialogActions } from '@mui/material'

interface EditableRow {
  id: GridRowId
  isNew?: boolean
  error?: boolean
  errors?: Array<{ path: string; message: string }>
  background_color?: string
}

export type EditableColumn<Row extends EditableRow> = GridColDef<Row, unknown> & {
  minDate?: string
  maxDate?: string
  downloadApiPath?: string
  filePathField?: string
  fileNameField?: string
  fileCol?: string
}

interface EditableTableProps<T extends EditableRow = EditableRow> {
  rows: T[]
  setRows: React.Dispatch<React.SetStateAction<T[]>>
  rowModesModel: GridRowModesModel
  setRowModesModel: React.Dispatch<React.SetStateAction<GridRowModesModel>>
  columns: GridColDef<T, unknown>[]
  processRowUpdate: (newRow: T, oldRow: T) => Promise<void>
  fieldToFocus?: string
  columnVisibilityModel?: Record<string, boolean>
  defaultItem: Record<string, unknown>
  isLoading?: boolean
  handleDeleteItem?: (id: GridRowId) => () => void
  isRowDeletable?: (row: T) => boolean
  hideUnavailableRowActions?: boolean
  toolbar?: React.ReactNode
  height?: string
  onRowSelectionModelChange?: (selectionModel: GridRowSelectionModel) => void
  rowSelectionModel?: GridRowSelectionModel
  checkboxSelection?: boolean
  addButtonDisabled?: boolean
  isCellEditable?: (params: GridCellParams<T, unknown>) => boolean
  isRowEditable?: (row: T) => boolean
  addButtonLabel?: string
  className?: string
  showPagination?: boolean
  additionalButton?: React.ReactNode
  readOnly?: boolean
  rightPanel?: React.ReactNode
}

function colorToClass(color: string | undefined): string {
  if (!color) return ''
  return `bg-${color.replace(/[^0-9a-f]/gi, '')}`
}

export const EditableTable = <T extends EditableRow>({
  rows,
  setRows,
  rowModesModel,
  setRowModesModel,
  columns,
  processRowUpdate,
  fieldToFocus,
  columnVisibilityModel,
  defaultItem,
  isLoading,
  handleDeleteItem,
  isRowDeletable,
  hideUnavailableRowActions,
  toolbar,
  height,
  onRowSelectionModelChange,
  rowSelectionModel,
  checkboxSelection = false,
  addButtonDisabled,
  isCellEditable,
  isRowEditable = () => true,
  addButtonLabel,
  className,
  showPagination = true,
  additionalButton,
  readOnly,
  rightPanel,
}: EditableTableProps<T>) => {
  const [paginationModel, setPaginationModel] = React.useState({
    pageSize: 100,
    page: 0,
  })

  const [deletedItem, setDeletedItem] = useState<GridRowId>('')
  const isSomeNewRow = rows?.some((item) => item.isNew)
  const isSomeRowEditing = Object.values(rowModesModel).some(
    (item) => item.mode === GridRowModes.Edit,
  )
  const { enqueueSnackbar } = useSnackbar()

  const handleRowEditStart = (
    params: GridRowEditStartParams<T>,
    event: { defaultMuiPrevented?: boolean },
  ) => {
    if (params.reason === GridRowEditStartReasons.cellDoubleClick) {
      event.defaultMuiPrevented = true
    }
    if (isSomeNewRow) {
      event.defaultMuiPrevented = true
    }
  }

  const handleRowEditStop = (
    params: GridRowEditStopParams<T>,
    event: { defaultMuiPrevented?: boolean },
  ) => {
    if (params.reason === GridRowEditStopReasons.rowFocusOut) {
      event.defaultMuiPrevented = true
    }
  }

  const handleRowModesModelChange = (newRowModesModel: GridRowModesModel) => {
    setRowModesModel(newRowModesModel)
  }

  const handleEditClick = (id: GridRowId) => () => {
    setRowModesModel({ ...rowModesModel, [id]: { mode: GridRowModes.Edit } })
  }

  const handleSaveClick = (id: GridRowId) => () => {
    setRowModesModel({ ...rowModesModel, [id]: { mode: GridRowModes.View } })
  }

  const handleCancelClick = (id: GridRowId) => () => {
    setRowModesModel({
      ...rowModesModel,
      [id]: { mode: GridRowModes.View, ignoreModifications: true },
    })

    const editedRow = rows.find((row) => row.id === id)
    if (editedRow?.isNew) {
      setRows(rows.filter((row) => row.id !== id))
    }
  }

  const handleProcessRowUpdate = async (newRow: T, oldRow: T) => {
    if (readOnly) return oldRow
    let resultRow = newRow
    try {
      await processRowUpdate(newRow, oldRow)

      const updatedRow = { ...newRow, isNew: false, error: false, errors: [] } as unknown as T
      setRows((current) => current.map((row) => (row.id === newRow.id ? updatedRow : row)))
      resultRow = updatedRow
    } catch (e: unknown) {
      const error = e as { inner?: Array<{ path: string; message: string }> }
      let errors = null
      if (error?.inner) {
        errors = error.inner.map((item) => ({ path: item.path, message: item.message }))
      }
      const errorRow = { ...newRow, error: true, errors: errors ?? undefined } as unknown as T
      setRows((current) => current.map((row) => (row.id === newRow.id ? errorRow : row)))
      throw errorRow
    }
    return resultRow
  }

  const handleProcessRowUpdateError = (error: T) => {
    let snackbarText = 'Произошла ошибка при отправке на сервер'
    if (error?.errors && error?.errors?.length !== 0) snackbarText = 'Ошибка валидации'
    enqueueSnackbar(snackbarText, {
      variant: 'error',
      autoHideDuration: 5000,
    })
  }

  const handleDeleteClick = (id: GridRowId) => () => {
    setDeletedItem(id)
  }

  const handleNo = () => {
    setDeletedItem('')
  }

  const handleYes = () => {
    handleDeleteItem?.(deletedItem)()
    setDeletedItem('')
  }

  const renderConfirmDialog = () => {
    if (deletedItem === '') {
      return null
    }
    return (
      <Dialog maxWidth='xs' open={!!deletedItem}>
        <DialogTitle>Вы уверены?</DialogTitle>
        <DialogContent dividers>{`Вы уверены, что хотите удалить запись?`}</DialogContent>
        <DialogActions>
          <Button onClick={handleNo}>Нет</Button>
          <Button onClick={handleYes}>Да</Button>
        </DialogActions>
      </Dialog>
    )
  }

  const getActions = (id: GridRowId) => {
    const isInEditMode = rowModesModel[id]?.mode === GridRowModes.Edit
    const row = rows.find((row) => row.id === id)
    if (!row) return []
    const isNew = row.isNew
    if (readOnly) return []
    if (isInEditMode) {
      return [
        <GridActionsCellItem
          key={1}
          icon={<SaveIcon />}
          label='Сохранить'
          onClick={handleSaveClick(id)}
        />,
        <GridActionsCellItem
          key={2}
          icon={<CancelIcon />}
          label='Отменить'
          className='textPrimary'
          onClick={handleCancelClick(id)}
          color='inherit'
        />,
      ]
    }
    const editDisabled = !isRowEditable(row) || isSomeNewRow || isSomeRowEditing
    const actions = []
    if (!hideUnavailableRowActions || !editDisabled) {
      actions.push(
        <GridActionsCellItem
          key={1}
          icon={<EditIcon />}
          label='Редактировать'
          className='tableActionCellItem'
          onClick={handleEditClick(id)}
          color='inherit'
          disabled={editDisabled}
        />,
      )
    }
    if (isNew) {
      actions.push(
        <GridActionsCellItem
          key={2}
          icon={<CancelIcon />}
          label='Отменить'
          className='textPrimary'
          onClick={handleCancelClick(id)}
          color='inherit'
        />,
      )
    } else if (handleDeleteItem) {
      const deleteDisabled = isSomeNewRow || isSomeRowEditing || isRowDeletable?.(row) === false
      if (hideUnavailableRowActions && deleteDisabled) return actions
      actions.push(
        <GridActionsCellItem
          key={2}
          icon={<DeleteIcon />}
          label='Удалить'
          onClick={handleDeleteClick(id)}
          color='inherit'
          className='tableActionCellItem'
          disabled={deleteDisabled}
        />,
      )
    }
    return actions
  }

  const defaultColumns = readOnly
    ? []
    : [
        {
          field: 'actions',
          type: 'actions' as const,
          headerName: '',
          width: 70,
          cellClassName: 'actions',
          getActions: ({ id }: { id: GridRowId }) => getActions(id),
        },
      ]
  const tableColumns: GridColDef<T, unknown>[] = [...defaultColumns, ...columns]
  const tableHeight = height ?? `calc(100vh - 150px)`
  const disabled = addButtonDisabled
  const rowSelectionParams: Record<string, unknown> = {}
  if (onRowSelectionModelChange) {
    rowSelectionParams.onRowSelectionModelChange = onRowSelectionModelChange
    rowSelectionParams.checkboxSelection = checkboxSelection
  }
  if (rowSelectionModel) {
    rowSelectionParams.rowSelectionModel = rowSelectionModel
  }

  const rowStyles = React.useMemo(() => {
    const map = new Map<
      string,
      { backgroundColor: string; '&:hover': { backgroundColor: string } }
    >()
    rows?.forEach((row: T) => {
      if (!row.background_color) return
      const cls = colorToClass(row.background_color)
      if (!map.has(cls)) {
        map.set(cls, {
          backgroundColor: row.background_color,
          '&:hover': { backgroundColor: row.background_color },
        })
      }
    })

    return Object.fromEntries(
      Array.from(map.entries()).map(([cls, styles]) => [`& .${cls}`, styles]),
    )
  }, [rows])

  return (
    <Grid spacing={2} container flexDirection={'column'}>
      {!readOnly && renderConfirmDialog()}
      <Grid size={12} sx={{ height: tableHeight }}>
        <DataGrid<T>
          className={`editableTable ${className}  ${showPagination ? '' : 'withoutPagination'}`}
          rows={rows}
          columns={tableColumns}
          loading={isLoading}
          editMode='row'
          rowModesModel={rowModesModel}
          onRowModesModelChange={handleRowModesModelChange}
          onRowEditStart={handleRowEditStart}
          onRowEditStop={handleRowEditStop}
          processRowUpdate={handleProcessRowUpdate}
          onProcessRowUpdateError={handleProcessRowUpdateError}
          {...rowSelectionParams}
          showToolbar
          slots={{ toolbar: EditableTableToolbar }}
          slotProps={{
            toolbar: {
              children: toolbar || (
                <DictionaryEditToolbar
                  setRows={
                    setRows as unknown as React.Dispatch<React.SetStateAction<EditableRow[]>>
                  }
                  setRowModesModel={setRowModesModel}
                  fieldToFocus={fieldToFocus}
                  defaultItem={defaultItem}
                  disabled={disabled || isSomeNewRow || isSomeRowEditing}
                  addButtonLabel={addButtonLabel}
                  additionalButton={additionalButton}
                  paginationModel={paginationModel}
                  readOnly={readOnly}
                  rightPanel={rightPanel}
                />
              ),
            },
          }}
          columnVisibilityModel={columnVisibilityModel}
          getCellClassName={(params: GridCellParams<T, unknown>) => {
            if (params.row.error) {
              const fieldHasError = params.row.errors?.find(
                (item: { path: string; message: string }) => item.path === params.field,
              )
              if (fieldHasError) return 'errorField'
            }
            return ''
          }}
          columnHeaderHeight={36}
          rowHeight={42}
          isCellEditable={readOnly ? () => false : isCellEditable}
          disableColumnMenu
          paginationModel={paginationModel}
          onPaginationModelChange={setPaginationModel}
          sx={rowStyles}
          getRowClassName={(params) => colorToClass(params.row.background_color)}
        />
      </Grid>
    </Grid>
  )
}
