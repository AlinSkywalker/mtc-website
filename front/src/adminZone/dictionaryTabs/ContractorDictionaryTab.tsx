import type { GridColDef } from '@mui/x-data-grid'
import { notifyRequestError } from '../../utils/asyncAction'
import { useEditableRows } from '../useEditableRows'
import { useCallback, useState } from 'react'
import { GridRowId, GridRowModesModel } from '@mui/x-data-grid'
import { useFetchContractorDictionaryList } from '../../queries/dictionary'
import apiClient from '../../api/api'
import { useQueryClient } from '@tanstack/react-query'
import { EditableTable } from '../EditableTable'
import * as Yup from 'yup'
import { multilineColumnType } from '../dataGridCell/GridEditMultilineCell'

interface ContractorDictionaryRow extends Record<string, unknown> {
  cont_fio: string
  cont_desc: string
  cont_email: string
  cont_tel3: string
  cont_tel2: string
  cont_tel1: string
  cont_zan: string
  id: GridRowId
  isNew?: boolean
}

const defaultItem: Omit<ContractorDictionaryRow, 'id' | 'isNew'> = {
  cont_fio: '',
  cont_desc: '',
  cont_email: '',
  cont_tel3: '',
  cont_tel2: '',
  cont_tel1: '',
  cont_zan: '',
}

const validationSchema = Yup.object({
  cont_fio: Yup.string().required('Поле обязательно для заполнения'),
  cont_zan: Yup.string().required('Поле обязательно для заполнения'),
})

export const ContractorDictionaryTab = () => {
  const queryClient = useQueryClient()
  const { isLoading, data } = useFetchContractorDictionaryList()

  const [rows, setRows] = useEditableRows<ContractorDictionaryRow>(
    data as ContractorDictionaryRow[] | undefined,
  )
  const [rowModesModel, setRowModesModel] = useState<GridRowModesModel>({})

  const handleSaveNewItem = (data: ContractorDictionaryRow) => {
    const { id, isNew, ...postedData } = data
    return apiClient.put('/api/contractorDictionary', postedData)
  }

  const handleDeleteItem = (id: GridRowId) => () => {
    apiClient
      .delete(`/api/contractorDictionary/${id}`)
      .then(() => queryClient.invalidateQueries({ queryKey: ['contractorDictionary'] }))
      .catch(notifyRequestError)
  }

  const handleSaveEditedItem = useCallback((data: ContractorDictionaryRow) => {
    const { id, isNew, ...postedData } = data
    return apiClient.post(`/api/contractorDictionary/${id}`, postedData)
  }, [])

  const columns: GridColDef<ContractorDictionaryRow, unknown>[] = [
    { field: 'cont_fio', headerName: 'ФИО', width: 350, editable: true },
    {
      field: 'cont_desc',
      headerName: 'Описание',
      width: 350,
      editable: true,
      ...multilineColumnType,
    },
    {
      field: 'cont_zan',
      headerName: 'Занятие',
      width: 150,
      editable: true,
      type: 'singleSelect',
      valueOptions: ['Администратор', 'Водитель', 'Повар'],
    },
    { field: 'cont_email', headerName: 'Email', width: 150, editable: true },
    { field: 'cont_tel1', headerName: 'Телефон 1', width: 150, editable: true },
    { field: 'cont_tel2', headerName: 'Телефон 2', width: 150, editable: true },
    { field: 'cont_tel3', headerName: 'Телефон 3', width: 150, editable: true },
  ]

  const fieldToFocus = 'cont_fio'
  const columnVisibilityModel = {}

  const processRowUpdate = async (newRow: ContractorDictionaryRow) => {
    validationSchema.validateSync(newRow, { abortEarly: false })
    const handleSave = newRow.isNew ? handleSaveNewItem : handleSaveEditedItem
    await handleSave(newRow)
    await queryClient.invalidateQueries({ queryKey: ['contractorDictionary'] })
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
