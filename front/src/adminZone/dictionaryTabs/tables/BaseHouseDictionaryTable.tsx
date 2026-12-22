import type { GridColDef } from '@mui/x-data-grid'
import { notifyRequestError } from '../../../utils/asyncAction'
import { useEditableRows } from '../../useEditableRows'
import { useCallback, useState } from 'react'
import { GridRowId, GridRowModesModel, GridRowSelectionModel } from '@mui/x-data-grid'
import { useFetchBaseHouseDictionaryList } from '../../../queries/dictionary'
import apiClient from '../../../api/api'
import { useQueryClient } from '@tanstack/react-query'
import { EditableTable } from '../../EditableTable'
import * as Yup from 'yup'
import Typography from '@mui/material/Typography'
import { checkboxColumnType } from '../../dataGridCell/GridEditCheckboxCell'

interface BaseHouseDictionaryRow extends Record<string, unknown> {
  basefd_name: string
  basefd_stol: string
  basefd_kuh: string
  id: GridRowId
  isNew?: boolean
}

const defaultItem: Omit<BaseHouseDictionaryRow, 'id' | 'isNew'> = {
  basefd_name: '',
  basefd_stol: '0',
  basefd_kuh: '',
}

const validationSchema = Yup.object({
  basefd_name: Yup.string().required('Поле обязательно для заполнения'),
})

interface BaseHouseDictionaryTableProps {
  onRowSelectionModelChange: (selectionModel: GridRowSelectionModel) => void
  selectedBase: number | null | undefined
}

export const BaseHouseDictionaryTable = ({
  onRowSelectionModelChange,
  selectedBase,
}: BaseHouseDictionaryTableProps) => {
  const queryClient = useQueryClient()
  const { isLoading, data } = useFetchBaseHouseDictionaryList(selectedBase)

  const [rows, setRows] = useEditableRows<BaseHouseDictionaryRow>(
    data as BaseHouseDictionaryRow[] | undefined,
  )
  const [rowModesModel, setRowModesModel] = useState<GridRowModesModel>({})

  const handleSaveNewItem = (data: BaseHouseDictionaryRow) => {
    const { id, isNew, ...postedData } = data
    return apiClient.put('/api/baseHouseDictionary', {
      ...postedData,
      basefd_base: selectedBase,
    })
  }

  const handleDeleteItem = (id: GridRowId) => () => {
    apiClient
      .delete(`/api/baseHouseDictionary/${id}`)
      .then(() =>
        queryClient.invalidateQueries({ queryKey: ['baseHouseDictionary', selectedBase] }),
      )
      .catch(notifyRequestError)
  }

  const handleSaveEditedItem = useCallback((data: BaseHouseDictionaryRow) => {
    const { id, isNew, ...postedData } = data
    return apiClient.post(`/api/baseHouseDictionary/${id}`, postedData)
  }, [])

  const columns: GridColDef<BaseHouseDictionaryRow, unknown>[] = [
    { field: 'basefd_name', headerName: 'Корпус и т.п.', width: 250, editable: true },
    {
      ...checkboxColumnType,
      field: 'basefd_stol',
      headerName: 'Столовая',
      width: 100,
      editable: true,
    },
    {
      ...checkboxColumnType,
      field: 'basefd_kuh',
      headerName: 'Кухня',
      width: 100,
      editable: true,
    },
  ]

  const fieldToFocus = 'basefd_name'
  const columnVisibilityModel = {}

  const processRowUpdate = async (newRow: BaseHouseDictionaryRow) => {
    validationSchema.validateSync(newRow, { abortEarly: false })
    const handleSave = newRow.isNew ? handleSaveNewItem : handleSaveEditedItem
    await handleSave(newRow)
    await queryClient.invalidateQueries({ queryKey: ['baseHouseDictionary', selectedBase] })
  }

  return (
    <>
      <Typography variant='h6' gutterBottom>
        Жилой фонд базы
      </Typography>
      <EditableTable
        rows={rows}
        setRows={setRows}
        rowModesModel={rowModesModel}
        setRowModesModel={setRowModesModel}
        columns={columns}
        processRowUpdate={processRowUpdate}
        fieldToFocus={fieldToFocus}
        columnVisibilityModel={columnVisibilityModel}
        defaultItem={defaultItem}
        isLoading={isLoading}
        handleDeleteItem={handleDeleteItem}
        height='600'
        onRowSelectionModelChange={onRowSelectionModelChange}
        addButtonDisabled={!selectedBase}
        showPagination={false}
      />
    </>
  )
}
