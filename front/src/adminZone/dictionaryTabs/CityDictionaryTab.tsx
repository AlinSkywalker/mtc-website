import type { GridColDef, GridRenderEditCellParams } from '@mui/x-data-grid'
import { notifyRequestError } from '../../utils/asyncAction'
import { useEditableRows } from '../useEditableRows'
import { useCallback, useState } from 'react'
import { GridRowId, GridRowModesModel } from '@mui/x-data-grid'
import { useFetchCityDictionaryList } from '../../queries/dictionary'
import apiClient from '../../api/api'
import { useQueryClient } from '@tanstack/react-query'
import { EditableTable } from '../EditableTable'
import * as Yup from 'yup'
import { multilineColumnType } from '../dataGridCell/GridEditMultilineCell'
import { SelectEditInputCell } from '../dataGridCell/SelectEditInputCell'

interface CityDictionaryRow extends Record<string, unknown> {
  name_city: string
  desc_city: string
  pred_city: string
  tel_city: string
  email: string
  id: GridRowId
  isNew?: boolean
}

const defaultItem: Omit<CityDictionaryRow, 'id' | 'isNew'> = {
  name_city: '',
  desc_city: '',
  pred_city: '',
  tel_city: '',
  email: '',
}

const validationSchema = Yup.object({
  name_city: Yup.string().required('Поле обязательно для заполнения'),
})

export const CityDictionaryTab = () => {
  const queryClient = useQueryClient()
  const { isLoading, data } = useFetchCityDictionaryList()

  const [rows, setRows] = useEditableRows<CityDictionaryRow>(
    data as CityDictionaryRow[] | undefined,
  )
  const [rowModesModel, setRowModesModel] = useState<GridRowModesModel>({})

  const handleSaveNewItem = (data: CityDictionaryRow) => {
    const { id, isNew, ...postedData } = data
    return apiClient.put('/api/cityDictionary', postedData)
  }

  const handleDeleteItem = (id: GridRowId) => () => {
    apiClient
      .delete(`/api/cityDictionary/${id}`)
      .then(() => queryClient.invalidateQueries({ queryKey: ['cityDictionary'] }))
      .catch(notifyRequestError)
  }

  const handleSaveEditedItem = useCallback((data: CityDictionaryRow) => {
    const { id, isNew, ...postedData } = data
    return apiClient.post(`/api/cityDictionary/${id}`, postedData)
  }, [])

  const renderSelectEditCell = (params: GridRenderEditCellParams<CityDictionaryRow, unknown>) => {
    return (
      <SelectEditInputCell {...params} dictionaryName='subektDictionary' nameField='city_sub' />
    )
  }
  const columns: GridColDef<CityDictionaryRow, unknown>[] = [
    { field: 'name_city', headerName: 'Название', width: 250, editable: true },
    {
      field: 'desc_city',
      headerName: 'Описание',
      width: 350,
      editable: true,
      ...multilineColumnType,
    },
    {
      field: 'sub_name',
      headerName: 'Регион',
      width: 350,
      editable: true,
      renderEditCell: renderSelectEditCell,
    },
    { field: 'pred_city', headerName: 'Представитель', width: 350, editable: true },
    { field: 'tel_city', headerName: 'Телефон', width: 150, editable: true },
    { field: 'email', headerName: 'Email', width: 150, editable: true },
    { field: 'city_sub', headerName: 'city_sub', width: 0, editable: true },
  ]

  const fieldToFocus = 'name_city'
  const columnVisibilityModel = { city_sub: false }

  const processRowUpdate = async (newRow: CityDictionaryRow) => {
    validationSchema.validateSync(newRow, { abortEarly: false })
    const handleSave = newRow.isNew ? handleSaveNewItem : handleSaveEditedItem
    await handleSave(newRow)
    await queryClient.invalidateQueries({ queryKey: ['cityDictionary'] })
  }

  return (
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
    />
  )
}
