import type { GridColDef, GridRenderEditCellParams } from '@mui/x-data-grid'
import { notifyRequestError } from '../../utils/asyncAction'
import { useEditableRows } from '../useEditableRows'
import { useCallback, useState } from 'react'
import { GridRowId, GridRowModesModel } from '@mui/x-data-grid'
import { useFetchDistrictDictionaryList } from '../../queries/dictionary'
import apiClient from '../../api/api'
import { useQueryClient } from '@tanstack/react-query'
import { SelectEditInputCell } from '../dataGridCell/SelectEditInputCell'
import * as Yup from 'yup'
import { EditableTable } from '../EditableTable'
import { multilineColumnType } from '../dataGridCell/GridEditMultilineCell'

interface DistrictDictionaryRow extends Record<string, unknown> {
  rai_reg: string
  rai_num: string
  rai_name: string
  rai_desc: string
  region_name: string
  id: GridRowId
  isNew?: boolean
}

const defaultItem: Omit<DistrictDictionaryRow, 'id' | 'isNew'> = {
  rai_reg: '',
  rai_num: '',
  rai_name: '',
  rai_desc: '',
  region_name: '',
}

const validationSchema = Yup.object({
  rai_reg: Yup.string().required('Поле обязательно для заполнения'),
  rai_num: Yup.string().required('Поле обязательно для заполнения'),
  rai_name: Yup.string().required('Поле обязательно для заполнения'),
})

export const DistrictDictionaryTab = () => {
  const queryClient = useQueryClient()
  const { isLoading, data } = useFetchDistrictDictionaryList()

  const [rows, setRows] = useEditableRows<DistrictDictionaryRow>(
    data as DistrictDictionaryRow[] | undefined,
  )
  const [rowModesModel, setRowModesModel] = useState<GridRowModesModel>({})

  const handleSaveNewItem = (data: DistrictDictionaryRow) => {
    const { id, isNew, ...postedData } = data
    return apiClient.put('/api/districtDictionary', postedData)
  }

  const handleDeleteItem = (id: GridRowId) => () => {
    apiClient
      .delete(`/api/districtDictionary/${id}`)
      .then(() => queryClient.invalidateQueries({ queryKey: ['districtDictionary'] }))
      .catch(notifyRequestError)
  }

  const handleSaveEditedItem = useCallback((data: DistrictDictionaryRow) => {
    const { id, isNew, ...postedData } = data
    return apiClient.post(`/api/districtDictionary/${id}`, postedData)
  }, [])

  const renderSelectEditCell = (
    params: GridRenderEditCellParams<DistrictDictionaryRow, unknown>,
  ) => {
    return <SelectEditInputCell {...params} dictionaryName='regionDictionary' nameField='rai_reg' />
  }

  const columns: GridColDef<DistrictDictionaryRow, unknown>[] = [
    { field: 'rai_num', headerName: 'Номер', width: 150, editable: true },
    { field: 'rai_name', headerName: 'Название', width: 350, editable: true },
    {
      field: 'rai_desc',
      headerName: 'Описание',
      width: 350,
      editable: true,
      ...multilineColumnType,
    },
    { field: 'rai_reg', headerName: 'rai_reg', width: 0, editable: true },
    {
      field: 'region_name',
      headerName: 'Регион',
      width: 350,
      editable: true,
      renderEditCell: renderSelectEditCell,
    },
  ]

  const fieldToFocus = 'rai_name'
  const columnVisibilityModel = {
    rai_reg: false,
  }

  const processRowUpdate = async (newRow: DistrictDictionaryRow) => {
    validationSchema.validateSync(newRow, { abortEarly: false })
    const handleSave = newRow.isNew ? handleSaveNewItem : handleSaveEditedItem
    await handleSave(newRow)
    await queryClient.invalidateQueries({ queryKey: ['districtDictionary'] })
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
