import type { GridRowModesModel, GridColDef, GridRowId } from '@mui/x-data-grid'
import { notifyRequestError } from '../../utils/asyncAction'
import { useEditableRows } from '../useEditableRows'
import React, { useCallback } from 'react'
import { useFetchMemberSportCategoryList } from '../../queries/member'
import apiClient from '../../api/api'
import { useQueryClient } from '@tanstack/react-query'
import { EditableTable } from '../EditableTable'
import * as Yup from 'yup'
import { dateColumnType } from '../dataGridCell/GridEditDateCell'
import { useIsAdmin } from '../../hooks/useIsAdmin'
import { useIsMobile } from '../../hooks/useIsMobile'
import { MobileMemberSportCategoryTab } from './mobileTabs/MobileMemberSportCategoryTab'
import type { MemberSportCategoryItem } from '../../types/api'

interface SportCategoryRow extends MemberSportCategoryItem {
  isNew?: boolean
  [key: string]: unknown
}

interface MemberSportCategoryTabProps {
  memberId: number | undefined
}

const defaultItem: Omit<SportCategoryRow, 'id' | 'member'> = {
  type: '',
  date_pr: '',
  ball: '',
  date_completion: '',
  gde_pris: '',
  nomer_prik: '',
}

const validationSchema = Yup.object({
  type: Yup.string().required('Поле обязательно для заполнения'),
  ball: Yup.string().required('Поле обязательно для заполнения'),
})

export const MemberSportCategoryTab: React.FC<MemberSportCategoryTabProps> = ({ memberId }) => {
  const isMobile = useIsMobile()
  const readOnly = !useIsAdmin()
  const queryClient = useQueryClient()
  const { isLoading, data } = useFetchMemberSportCategoryList(memberId ?? 0)

  const [rows, setRows] = useEditableRows<SportCategoryRow>(data as SportCategoryRow[] | undefined)
  const [rowModesModel, setRowModesModel] = React.useState<GridRowModesModel>({})

  const handleSaveNewItem = (data: SportCategoryRow) => {
    const { id, isNew, ...postedData } = data
    return apiClient.put(`/api/memberList/${memberId}/sportCategory`, postedData)
  }

  const handleDeleteItem = (id: GridRowId) => () => {
    apiClient
      .delete(`/api/memberList/${memberId}/sportCategory/${id}`)
      .then(() =>
        queryClient.invalidateQueries({ queryKey: ['member', memberId, 'sportCategory'] }),
      )
      .catch(notifyRequestError)
  }

  const handleSaveEditedItem = useCallback(
    (data: SportCategoryRow) => {
      const { id, isNew, ...postedData } = data
      return apiClient.post(`/api/memberList/${memberId}/sportCategory/${id}`, postedData)
    },
    [memberId],
  )

  const columns: GridColDef<SportCategoryRow, unknown>[] = [
    {
      field: 'type',
      headerName: 'Тип',
      width: 150,
      editable: !readOnly,
      type: 'singleSelect',
      valueOptions: ['Разряд', 'Судья', 'Инструктор'],
    },
    {
      field: 'ball',
      headerName: 'Разряд/Категория',
      width: 180,
      editable: !readOnly,
    },
    {
      ...dateColumnType,
      field: 'date_completion',
      headerName: 'Выполнен',
      width: 120,
      editable: !readOnly,
    },
    {
      ...dateColumnType,
      field: 'date_pr',
      headerName: 'Присвоен',
      width: 120,
      editable: !readOnly,
    },
    {
      field: 'nomer_prik',
      headerName: 'Номер приказа',
      width: 180,
      editable: !readOnly,
    },
    {
      field: 'gde_pris',
      headerName: 'Где присвоили',
      width: 180,
      editable: !readOnly,
    },
  ]
  const fieldToFocus = 'type'
  const columnVisibilityModel = {}

  const processRowUpdate = async (newRow: SportCategoryRow) => {
    validationSchema.validateSync(newRow, { abortEarly: false })
    const handleSave = newRow.isNew ? handleSaveNewItem : handleSaveEditedItem
    await handleSave(newRow)
    await queryClient.invalidateQueries({ queryKey: ['member', memberId, 'sportCategory'] })
  }

  if (!memberId) return null
  if (isMobile) return <MobileMemberSportCategoryTab isLoading={isLoading} data={data} />

  return (
    <EditableTable<SportCategoryRow>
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
      readOnly={readOnly}
    />
  )
}
