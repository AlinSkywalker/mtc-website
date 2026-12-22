import type { GridColDef, GridRenderEditCellParams } from '@mui/x-data-grid'
import { notifyRequestError } from '../../../utils/asyncAction'
import { useEditableRows } from '../../useEditableRows'
import { useCallback, useState } from 'react'
import { GridRowId, GridRowModesModel, GridRowSelectionModel } from '@mui/x-data-grid'
import { useFetchLaboratoryDictionaryList } from '../../../queries/dictionary'
import apiClient from '../../../api/api'
import { useQueryClient } from '@tanstack/react-query'
import { DistrictSelectMenu } from '../../dataGridCell/DistrictSelectMenu'
import { EditableTable } from '../../EditableTable'
import * as Yup from 'yup'
import { multilineColumnType } from '../../dataGridCell/GridEditMultilineCell'

interface LaboratoryDictionaryRow extends Record<string, unknown> {
  laba_rai: string
  laba_desk: string
  laba_name: string
  rai_name: string
  region_name?: string
  rai_reg?: string
  id: GridRowId
  isNew?: boolean
}

const defaultItem: Omit<LaboratoryDictionaryRow, 'id' | 'isNew'> = {
  laba_rai: '',
  laba_desk: '',
  laba_name: '',
  rai_name: '',
}

const validationSchema = Yup.object({
  laba_rai: Yup.string().required('Поле обязательно для заполнения'),
  laba_name: Yup.string().required('Поле обязательно для заполнения'),
})

interface LaboratoryDictionaryTableProps {
  onRowSelectionModelChange: (selectionModel: GridRowSelectionModel) => void
}

export const LaboratoryDictionaryTable = ({
  onRowSelectionModelChange,
}: LaboratoryDictionaryTableProps) => {
  const queryClient = useQueryClient()
  const { isLoading, data } = useFetchLaboratoryDictionaryList()

  const [rows, setRows] = useEditableRows<LaboratoryDictionaryRow>(
    data as LaboratoryDictionaryRow[] | undefined,
  )
  const [rowModesModel, setRowModesModel] = useState<GridRowModesModel>({})

  const handleSaveNewItem = (data: LaboratoryDictionaryRow) => {
    const { id, isNew, ...postedData } = data
    return apiClient.put('/api/laboratoryDictionary', postedData)
  }

  const handleDeleteItem = (id: GridRowId) => () => {
    apiClient
      .delete(`/api/laboratoryDictionary/${id}`)
      .then(() => queryClient.invalidateQueries({ queryKey: ['laboratoryDictionary'] }))
      .catch(notifyRequestError)
  }

  const handleSaveEditedItem = useCallback((data: LaboratoryDictionaryRow) => {
    const { id, isNew, ...postedData } = data
    return apiClient.post(`/api/laboratoryDictionary/${id}`, postedData)
  }, [])

  const renderSelectEditCell = (
    params: GridRenderEditCellParams<LaboratoryDictionaryRow, unknown>,
  ) => {
    return <DistrictSelectMenu {...params} nameField='laba_rai' />
  }

  const columns: GridColDef<LaboratoryDictionaryRow, unknown>[] = [
    { field: 'laba_name', headerName: 'Название', width: 250, editable: true },
    {
      field: 'laba_desk',
      headerName: 'Описание',
      width: 350,
      editable: true,
      ...multilineColumnType,
    },
    { field: 'laba_rai', headerName: 'laba_rai', width: 0, editable: true },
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

  const fieldToFocus = 'laba_name'
  const columnVisibilityModel = {
    laba_rai: false,
    region_name: false,
    rai_reg: false,
  }

  const processRowUpdate = async (newRow: LaboratoryDictionaryRow) => {
    validationSchema.validateSync(newRow, { abortEarly: false })
    const handleSave = newRow.isNew ? handleSaveNewItem : handleSaveEditedItem
    await handleSave(newRow)
    await queryClient.invalidateQueries({ queryKey: ['laboratoryDictionary'] })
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
