import type { GridColDef } from '@mui/x-data-grid'
import { notifyRequestError } from '../../utils/asyncAction'
import { useEditableRows } from '../useEditableRows'
import { useState } from 'react'
import { GridRowId, GridRowModesModel } from '@mui/x-data-grid'
import { useFetchRegionDictionaryList } from '../../queries/dictionary'
import apiClient from '../../api/api'
import { useQueryClient } from '@tanstack/react-query'
import { EditableTable } from '../EditableTable'
import * as Yup from 'yup'
import { multilineColumnType } from '../dataGridCell/GridEditMultilineCell'

interface RegionDictionaryRow extends Record<string, unknown> {
  region_desk: string
  region_name: string
  id: GridRowId
  isNew?: boolean
}

const defaultItem: Omit<RegionDictionaryRow, 'id' | 'isNew'> = {
  region_desk: '',
  region_name: '',
}

const validationSchema = Yup.object({
  region_name: Yup.string().required('Поле обязательно для заполнения'),
})

export const RegionDictionaryTab = () => {
  const queryClient = useQueryClient()
  const { isLoading, data } = useFetchRegionDictionaryList()

  const [rows, setRows] = useEditableRows<RegionDictionaryRow>(
    data as RegionDictionaryRow[] | undefined,
  )
  const [rowModesModel, setRowModesModel] = useState<GridRowModesModel>({})

  const handleSaveNewItem = (data: RegionDictionaryRow) => {
    return apiClient.put('/api/regionDictionary', {
      desc: data.region_desk,
      name: data.region_name,
    })
  }

  const handleDeleteItem = (id: GridRowId) => () => {
    apiClient
      .delete(`/api/regionDictionary/${id}`)
      .then(() => queryClient.invalidateQueries({ queryKey: ['regionDictionary'] }))
      .catch(notifyRequestError)
  }

  const handleSaveEditedItem = (data: RegionDictionaryRow) => {
    return apiClient.post(`/api/regionDictionary/${data.id}`, {
      desc: data.region_desk,
      name: data.region_name,
    })
  }

  const columns: GridColDef<RegionDictionaryRow, unknown>[] = [
    {
      field: 'region_name',
      headerName: 'Название',
      width: 350,
      editable: true,
    },
    {
      field: 'region_desk',
      headerName: 'Описание',
      width: 450,
      editable: true,
      ...multilineColumnType,
    },
  ]

  const fieldToFocus = 'region_name'
  const columnVisibilityModel = {}

  const processRowUpdate = async (newRow: RegionDictionaryRow) => {
    validationSchema.validateSync(newRow, { abortEarly: false })
    const handleSave = newRow.isNew ? handleSaveNewItem : handleSaveEditedItem
    await handleSave(newRow)
    await queryClient.invalidateQueries({ queryKey: ['regionDictionary'] })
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
