import type { GridColDef } from '@mui/x-data-grid'
import { notifyRequestError } from '../../../utils/asyncAction'
import { useEditableRows } from '../../useEditableRows'
import { useCallback, useState } from 'react'
import { GridRowId, GridRowModesModel, GridRowSelectionModel } from '@mui/x-data-grid'
import apiClient from '../../../api/api'
import { useQueryClient } from '@tanstack/react-query'
import { EditableTable } from '../../EditableTable'
import * as Yup from 'yup'
import { multilineColumnType } from '../../dataGridCell/GridEditMultilineCell'
import { useFetchEquipmentTemplate } from '../../../queries/equipment'

interface TemplateDictionaryRow extends Record<string, unknown> {
  template_name: string
  template_desc: string
  id: GridRowId
  isNew?: boolean
}

const defaultItem: Omit<TemplateDictionaryRow, 'id' | 'isNew'> = {
  template_name: '',
  template_desc: '',
}

const validationSchema = Yup.object({
  template_name: Yup.string().required('Поле обязательно для заполнения'),
})

interface TemplateDictionaryTableProps {
  onRowSelectionModelChange: (selectionModel: GridRowSelectionModel) => void
}

export const TemplateDictionaryTable = ({
  onRowSelectionModelChange,
}: TemplateDictionaryTableProps) => {
  const queryClient = useQueryClient()
  const { isLoading, data } = useFetchEquipmentTemplate()

  const [rows, setRows] = useEditableRows<TemplateDictionaryRow>(
    data as TemplateDictionaryRow[] | undefined,
  )
  const [rowModesModel, setRowModesModel] = useState<GridRowModesModel>({})

  const handleSaveNewItem = (data: TemplateDictionaryRow) => {
    const { id, isNew, ...postedData } = data
    return apiClient.put('/api/dictionary/equipmentTemplate', postedData)
  }

  const handleDeleteItem = (id: GridRowId) => () => {
    apiClient
      .delete(`/api/dictionary/equipmentTemplate/${id}`)
      .then(() => queryClient.invalidateQueries({ queryKey: ['equipmentTemplateDictionary'] }))
      .catch(notifyRequestError)
  }

  const handleSaveEditedItem = useCallback((data: TemplateDictionaryRow) => {
    const { id, isNew, ...postedData } = data
    return apiClient.post(`/api/dictionary/equipmentTemplate/${id}`, postedData)
  }, [])

  const columns: GridColDef<TemplateDictionaryRow, unknown>[] = [
    { field: 'template_name', headerName: 'Название', width: 250, editable: true },
    {
      field: 'template_desc',
      headerName: 'Описание',
      width: 350,
      editable: true,
      ...multilineColumnType,
    },
  ]

  const fieldToFocus = 'template_name'
  const columnVisibilityModel = {}

  const processRowUpdate = async (newRow: TemplateDictionaryRow) => {
    validationSchema.validateSync(newRow, { abortEarly: false })
    const handleSave = newRow.isNew ? handleSaveNewItem : handleSaveEditedItem
    await handleSave(newRow)
    await queryClient.invalidateQueries({ queryKey: ['equipmentTemplateDictionary'] })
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
      height='600'
      onRowSelectionModelChange={onRowSelectionModelChange}
    />
  )
}
