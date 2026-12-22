import type { GridRowModesModel, GridRowId, GridCellParams, GridColDef } from '@mui/x-data-grid'
import { notifyRequestError } from '../../utils/asyncAction'
import { useEditableRows } from '../useEditableRows'
import React, { useCallback } from 'react'
import { useFetchMemberExamList } from '../../queries/member'
import apiClient from '../../api/api'
import { useQueryClient } from '@tanstack/react-query'
import { EditableTable } from '../EditableTable'
import * as Yup from 'yup'
import { dateColumnType } from '../dataGridCell/GridEditDateCell'
import { useIsAdmin } from '../../hooks/useIsAdmin'
import { useIsMobile } from '../../hooks/useIsMobile'
import { MobileMemberExamTab } from './mobileTabs/MobileMemberExamTab'
import type { MemberExamItem } from '../../types/api'

interface ExamRow extends MemberExamItem {
  isNew?: boolean
  [key: string]: unknown
}

interface MemberExamTabProps {
  memberId: number | undefined
}

const defaultItem: Omit<ExamRow, 'id' | 'zachmemb'> = {
  zach_name: '',
  zach_note: '',
  zach_e2: 0,
  zach_e1: 0,
  zach_grade: '',
  zach_date: '',
}

const validationSchema = Yup.object({
  zach_name: Yup.string().required('Поле обязательно для заполнения'),
  zach_grade: Yup.string().required('Поле обязательно для заполнения'),
})

export const MemberExamTab: React.FC<MemberExamTabProps> = ({ memberId }) => {
  const readOnly = !useIsAdmin()
  const queryClient = useQueryClient()
  const isMobile = useIsMobile()
  const { isLoading, data } = useFetchMemberExamList(memberId ?? 0)

  const [rows, setRows] = useEditableRows<ExamRow>(data as ExamRow[] | undefined)
  const [rowModesModel, setRowModesModel] = React.useState<GridRowModesModel>({})

  const handleSaveNewItem = (data: ExamRow) => {
    const { id, isNew, ...postedData } = data
    return apiClient.put(`/api/memberList/${memberId}/exam`, postedData)
  }

  const handleDeleteItem = (id: GridRowId) => () => {
    apiClient
      .delete(`/api/memberList/${memberId}/exam/${id}`)
      .then(() => queryClient.invalidateQueries({ queryKey: ['member', memberId, 'exam'] }))
      .catch(notifyRequestError)
  }

  const handleSaveEditedItem = useCallback(
    (data: ExamRow) => {
      const { id, isNew, ...postedData } = data
      return apiClient.post(`/api/memberList/${memberId}/exam/${id}`, postedData)
    },
    [memberId],
  )

  const columns: GridColDef<ExamRow, unknown>[] = [
    {
      field: 'zach_name',
      headerName: 'Зачет',
      width: 250,
      editable: !readOnly,
      type: 'singleSelect',
      valueOptions: [
        'Оказание доврачебной помощи',
        'Транспортировка подручными средствами',
        'Нормативные документы ФАР',
        'Cпасработы на сложном рельефе в двойке',
        'Cпасработы на сложном рельефе в группе',
      ],
    },
    {
      field: 'zach_grade',
      headerName: 'Оценка',
      width: 150,
      editable: !readOnly,
      type: 'singleSelect',
      valueOptions: ['3', '4', '5'],
    },
    {
      field: 'zach_e1',
      headerName: 'Экзаменатор 1',
      width: 200,
      editable: !readOnly,
    },
    {
      field: 'zach_e2',
      headerName: 'Экзаменатор 2',
      width: 200,
      editable: !readOnly,
    },
    {
      ...dateColumnType,
      field: 'zach_date',
      headerName: 'Дата зачета',
      width: 120,
      editable: !readOnly,
    },
    { field: 'zach_note', headerName: 'Заметки', width: 350, editable: !readOnly },
  ]
  const fieldToFocus = 'zach_name'
  const columnVisibilityModel = {}

  const processRowUpdate = async (newRow: ExamRow) => {
    validationSchema.validateSync(newRow, { abortEarly: false })
    const handleSave = newRow.isNew ? handleSaveNewItem : handleSaveEditedItem
    await handleSave(newRow)
    await queryClient.invalidateQueries({ queryKey: ['member', memberId, 'exam'] })
  }

  if (!memberId) return null
  if (isMobile) return <MobileMemberExamTab isLoading={isLoading} data={data} />

  return (
    <EditableTable<ExamRow>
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
      isCellEditable={(params: GridCellParams<ExamRow, unknown>) =>
        params.field !== 'fio' || Boolean(params.row.isNew)
      }
      readOnly={readOnly}
    />
  )
}
