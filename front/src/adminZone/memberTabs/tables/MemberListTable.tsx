import type { GridRowModesModel, GridCellParams, GridColDef, GridRowId } from '@mui/x-data-grid'
import { notifyRequestError } from '../../../utils/asyncAction'
import { useEditableRows } from '../../useEditableRows'
import React from 'react'
import { useFetchMemberList } from '../../../queries/member'
import { Link } from '@mui/material'
import { useNavigate } from 'react-router-dom'
import apiClient from '../../../api/api'
import { useQueryClient } from '@tanstack/react-query'
import { EditableTable } from '../../EditableTable'
import * as Yup from 'yup'
import { SelectEditInputCell } from '../../dataGridCell/SelectEditInputCell'
import { dateColumnType } from '../../dataGridCell/GridEditDateCell'
import { sizeClothOptions, sizeShoeOptions } from '../../../constants'
import { checkboxColumnType } from '../../dataGridCell/GridEditCheckboxCell'
import type { MemberItem } from '../../../types/api'

interface MemberRow extends MemberItem {
  isNew?: boolean
  name_city?: string
}

const defaultItem: Omit<MemberRow, 'id'> = {
  fio: '',
  gender: '',
  memb_city: 0,
  name_city: '',
  tel_1: '',
  tel_2: '',
  memb_email: '',
  size_cloth: '?',
  size_shoe: '?',
  date_birth: '',
  memb: false,
}

const validationSchema = Yup.object({
  fio: Yup.string().required('Поле обязательно для заполнения'),
  gender: Yup.string().required('Поле обязательно для заполнения'),
})

export const MemberListTable = () => {
  const { isLoading, data } = useFetchMemberList()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [rows, setRows] = useEditableRows<MemberRow>(data)
  const [rowModesModel, setRowModesModel] = React.useState<GridRowModesModel>({})

  const handleClickName = (id: number) => () => {
    void navigate(`/crm/member/${id}`)
  }

  const handleSaveNewItem = (data: MemberRow) => {
    const { id, isNew, ...postedData } = data
    return apiClient.put('/api/memberList', postedData)
  }

  const handleDeleteItem = (id: GridRowId) => () => {
    apiClient
      .delete(`/api/memberList/${id}`)
      .then(() => queryClient.invalidateQueries({ queryKey: ['memberList'] }))
      .catch(notifyRequestError)
  }

  const handleSaveEditedItem = React.useCallback((data: MemberRow) => {
    const { id, isNew, ...postedData } = data
    return apiClient.post(`/api/memberList/${id}`, postedData)
  }, [])

  const renderCitySelectEditCell = (params: GridCellParams<MemberRow, unknown>) => {
    return (
      <SelectEditInputCell
        {...params}
        value={String(params.value ?? '')}
        dictionaryName='cityDictionary'
        nameField='memb_city'
        secondarySourceArray={['count_name', 'okr_name', 'sub_name']}
      />
    )
  }

  const renderLink = (params: GridCellParams<MemberRow, unknown>) => {
    const link = (params.value as string) ?? ''

    return (
      <Link onClick={handleClickName(params.row.id)} sx={{ cursor: 'pointer' }}>
        {link}
      </Link>
    )
  }

  const columns: GridColDef<MemberRow, unknown>[] = [
    {
      field: 'fio',
      headerName: 'ФИО',
      width: 250,
      renderCell: renderLink,
      editable: true,
    },
    {
      field: 'gender',
      headerName: 'Пол',
      width: 100,
      editable: true,
      type: 'singleSelect',
      valueOptions: ['М', 'Ж'],
    },
    {
      ...dateColumnType,
      field: 'date_birth',
      headerName: 'Дата рождения',
      width: 150,
      editable: true,
    },
    {
      field: 'name_city',
      headerName: 'Город',
      width: 150,
      editable: true,
      renderEditCell: renderCitySelectEditCell,
    },
    { field: 'memb_email', headerName: 'Email', width: 150, editable: true },
    { field: 'tel_1', headerName: 'Телефон', width: 150, editable: true },
    { field: 'tel_2', headerName: 'Телефон доп', width: 150, editable: true },
    {
      field: 'size_cloth',
      headerName: 'Размер одежды',
      width: 150,
      editable: true,
      type: 'singleSelect',
      valueOptions: sizeClothOptions,
    },
    {
      field: 'size_shoe',
      headerName: 'Размер обуви',
      width: 150,
      editable: true,
      type: 'singleSelect',
      valueOptions: sizeShoeOptions,
    },
    {
      ...checkboxColumnType,
      field: 'memb',
      headerName: 'Член клуба',
      width: 100,
      editable: true,
    },
    { field: 'memb_city', headerName: 'memb_city', width: 0, editable: true },
  ]

  const fieldToFocus = 'fio'
  const columnVisibilityModel = {
    memb_city: false,
  }

  const processRowUpdate = async (newRow: MemberRow) => {
    validationSchema.validateSync(newRow, { abortEarly: false })
    const handleSave = newRow.isNew ? handleSaveNewItem : handleSaveEditedItem
    await handleSave(newRow)
    await queryClient.invalidateQueries({ queryKey: ['memberList'] })
  }

  return (
    <EditableTable<MemberRow>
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
