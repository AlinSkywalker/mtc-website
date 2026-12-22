import type { GridColDef, GridRenderEditCellParams } from '@mui/x-data-grid'
import { notifyRequestError } from '../../utils/asyncAction'
import { useEditableRows } from '../useEditableRows'
import { useCallback, useState } from 'react'
import { GridRowId, GridRowModesModel } from '@mui/x-data-grid'
import { useFetchSummitDictionaryList } from '../../queries/dictionary'
import apiClient from '../../api/api'
import { useQueryClient } from '@tanstack/react-query'
import { EditableTable } from '../EditableTable'
import { DistrictSelectMenu } from '../dataGridCell/DistrictSelectMenu'
import { multilineColumnType } from '../dataGridCell/GridEditMultilineCell'
import * as Yup from 'yup'

interface SummitDictionaryRow extends Record<string, unknown> {
  mount_rai: string
  mount_desc: string
  mount_height: string
  mount_name: string
  rai_name: string
  region_name?: string
  rai_reg?: string
  id: GridRowId
  isNew?: boolean
}

const defaultItem: Omit<SummitDictionaryRow, 'id' | 'isNew'> = {
  mount_rai: '',
  mount_desc: '',
  mount_height: '',
  mount_name: '',
  rai_name: '',
}

const validationSchema = Yup.object({
  mount_rai: Yup.string().required('Поле обязательно для заполнения'),
  mount_name: Yup.string().required('Поле обязательно для заполнения'),
})

export const SummitDictionaryTab = () => {
  const queryClient = useQueryClient()
  const { isLoading, data } = useFetchSummitDictionaryList()

  const [rows, setRows] = useEditableRows<SummitDictionaryRow>(
    data as SummitDictionaryRow[] | undefined,
  )
  const [rowModesModel, setRowModesModel] = useState<GridRowModesModel>({})

  const handleSaveNewItem = (data: SummitDictionaryRow) => {
    const { id, isNew, ...postedData } = data
    return apiClient.put('/api/summitDictionary', postedData)
  }

  const handleDeleteItem = (id: GridRowId) => () => {
    apiClient
      .delete(`/api/summitDictionary/${id}`)
      .then(() => queryClient.invalidateQueries({ queryKey: ['summitDictionary'] }))
      .catch(notifyRequestError)
  }

  const handleSaveEditedItem = useCallback((data: SummitDictionaryRow) => {
    const { id, isNew, ...postedData } = data
    return apiClient.post(`/api/summitDictionary/${id}`, postedData)
  }, [])

  const renderSelectEditCell = (params: GridRenderEditCellParams<SummitDictionaryRow, unknown>) => {
    return <DistrictSelectMenu {...params} nameField='mount_rai' />
  }

  const columns: GridColDef<SummitDictionaryRow, unknown>[] = [
    { field: 'mount_name', headerName: 'Название', width: 250, editable: true },
    {
      field: 'mount_desc',
      headerName: 'Описание',
      width: 350,
      editable: true,
      ...multilineColumnType,
    },
    { field: 'mount_height', headerName: 'Высота', width: 100, editable: true, type: 'number' },
    { field: 'mount_rai', headerName: 'mount_rai', width: 0, editable: true },
    {
      field: 'rai_name',
      headerName: 'Район',
      width: 350,
      editable: true,
      renderEditCell: renderSelectEditCell,
    },
    { field: 'region_name', headerName: 'region_name', width: 0, editable: true },
    { field: 'rai_reg', headerName: 'rai_reg', width: 0, editable: true },
  ]

  const fieldToFocus = 'mount_name'
  const columnVisibilityModel = {
    mount_rai: false,
    region_name: false,
    rai_reg: false,
  }

  const processRowUpdate = async (newRow: SummitDictionaryRow) => {
    validationSchema.validateSync(newRow, { abortEarly: false })
    const handleSave = newRow.isNew ? handleSaveNewItem : handleSaveEditedItem
    await handleSave(newRow)
    await queryClient.invalidateQueries({ queryKey: ['summitDictionary'] })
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
