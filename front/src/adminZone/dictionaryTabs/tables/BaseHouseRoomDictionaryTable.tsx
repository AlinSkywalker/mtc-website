import type { GridColDef } from '@mui/x-data-grid'
import { notifyRequestError } from '../../../utils/asyncAction'
import { useEditableRows } from '../../useEditableRows'
import { useCallback, useState } from 'react'
import { GridRowId, GridRowModesModel } from '@mui/x-data-grid'
import { useFetchBaseHouseRoomDictionaryList } from '../../../queries/dictionary'
import apiClient from '../../../api/api'
import { useQueryClient } from '@tanstack/react-query'
import { EditableTable } from '../../EditableTable'
import * as Yup from 'yup'
import Typography from '@mui/material/Typography'
import { dateColumnType } from '../../dataGridCell/GridEditDateCell'
import { checkboxColumnType } from '../../dataGridCell/GridEditCheckboxCell'

interface BaseHouseRoomDictionaryRow extends Record<string, unknown> {
  basenom_name?: string
  basenom_mest: string
  basenom_ud: string
  basenom_bal: string
  basenom_sem: string
  basenom_pod: string
  basenom_prais: string
  basenom_akt?: string
  basenom_koi?: string
  id: GridRowId
  isNew?: boolean
}

const defaultItem: Omit<BaseHouseRoomDictionaryRow, 'id' | 'isNew'> = {
  basenom_mest: '',
  basenom_ud: '',
  basenom_bal: '',
  basenom_sem: '',
  basenom_pod: '',
  basenom_prais: '',
  basenom_akt: '',
}

const validationSchema = Yup.object({
  basenom_mest: Yup.string().required('Поле обязательно для заполнения'),
  basenom_prais: Yup.string().required('Поле обязательно для заполнения'),
})

interface BaseHouseRoomDictionaryTableProps {
  selectedBase: unknown
  selectedBaseHouse: unknown
}

export const BaseHouseRoomDictionaryTable = ({
  selectedBase,
  selectedBaseHouse,
}: BaseHouseRoomDictionaryTableProps) => {
  const queryClient = useQueryClient()
  const { isLoading, data } = useFetchBaseHouseRoomDictionaryList(
    typeof selectedBaseHouse === 'number' || typeof selectedBaseHouse === 'string'
      ? Number(selectedBaseHouse)
      : undefined,
  )

  const [rows, setRows] = useEditableRows<BaseHouseRoomDictionaryRow>(
    data as BaseHouseRoomDictionaryRow[] | undefined,
  )
  const [rowModesModel, setRowModesModel] = useState<GridRowModesModel>({})

  const handleSaveNewItem = (data: BaseHouseRoomDictionaryRow) => {
    const { id, isNew, ...postedData } = data
    return apiClient.put('/api/baseHouseRoomDictionary', {
      ...postedData,
      basenom_fd: selectedBaseHouse,
    })
  }

  const handleDeleteItem = (id: GridRowId) => () => {
    apiClient
      .delete(`/api/baseHouseRoomDictionary/${id}`)
      .then(() =>
        queryClient.invalidateQueries({ queryKey: ['baseHouseRoomDictionary', selectedBaseHouse] }),
      )
      .catch(notifyRequestError)
  }

  const handleSaveEditedItem = useCallback((data: BaseHouseRoomDictionaryRow) => {
    const { id, isNew, ...postedData } = data
    return apiClient.post(`/api/baseHouseRoomDictionary/${id}`, postedData)
  }, [])

  const columns: GridColDef<BaseHouseRoomDictionaryRow, unknown>[] = [
    {
      field: 'basenom_name',
      headerName: 'Название',
      width: 150,
      editable: true,
    },
    {
      field: 'basenom_mest',
      headerName: 'Мест',
      width: 80,
      editable: true,
      type: 'number',
    },
    {
      field: 'basenom_ud',
      headerName: 'Удобства',
      width: 120,
      editable: true,
      type: 'singleSelect',
      valueOptions: ['В номере', 'На этаже', 'На улице'],
    },
    {
      ...checkboxColumnType,
      field: 'basenom_bal',
      headerName: 'Балкон',
      width: 80,
      editable: true,
    },
    {
      ...checkboxColumnType,
      field: 'basenom_sem',
      headerName: 'Семейный',
      width: 80,
      editable: true,
    },
    {
      ...checkboxColumnType,
      field: 'basenom_pod',
      headerName: 'Раскладушка',
      width: 100,
      editable: true,
    },
    { field: 'basenom_prais', headerName: 'Цена', width: 90, editable: true, type: 'number' },
    {
      ...dateColumnType,
      field: 'basenom_akt',
      headerName: 'Актуальность',
      width: 120,
      editable: true,
    },
    {
      ...checkboxColumnType,
      field: 'basenom_koi',
      headerName: 'По кроватно',
      width: 100,
      editable: true,
    },
  ]

  const fieldToFocus = 'basenom_name'
  const columnVisibilityModel = {}

  const processRowUpdate = async (newRow: BaseHouseRoomDictionaryRow) => {
    validationSchema.validateSync(newRow, { abortEarly: false })
    const handleSave = newRow.isNew ? handleSaveNewItem : handleSaveEditedItem
    await handleSave(newRow)
    await queryClient.invalidateQueries({
      queryKey: ['baseHouseRoomDictionary', selectedBaseHouse],
    })
  }

  return (
    <>
      <Typography variant='h6' gutterBottom>
        Номера в корпусах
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
        addButtonDisabled={!selectedBaseHouse}
      />
    </>
  )
}
