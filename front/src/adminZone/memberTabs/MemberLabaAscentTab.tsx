import type {
  GridRenderEditCellParams,
  GridRowModesModel,
  GridRowId,
  GridColDef,
} from '@mui/x-data-grid'
import { notifyRequestError } from '../../utils/asyncAction'
import { useEditableRows } from '../useEditableRows'
import React, { useCallback } from 'react'
import { useFetchMemberLabaAscentList } from '../../queries/member'
import apiClient from '../../api/api'
import { useQueryClient } from '@tanstack/react-query'
import { EditableTable } from '../EditableTable'
import * as Yup from 'yup'
import { dateColumnType } from '../dataGridCell/GridEditDateCell'
import { GridEditInputCell } from '@mui/x-data-grid'
import { useIsMobile } from '../../hooks/useIsMobile'
import { MobileMemberLabaAscentTab } from './mobileTabs/MobileMemberLabaAscentTab'
import { useIsAdmin } from '../../hooks/useIsAdmin'
import {
  useFetchLaboratoryDictionaryList,
  useFetchLaboratoryRouteDictionaryList,
} from '../../queries/dictionary'
import { SelectEditInputCell } from '../dataGridCell/SelectEditInputCell'
import type { MemberLabaAscentItem } from '../../types/api'

interface LabaAscentRow extends MemberLabaAscentItem {
  isNew?: boolean
  [key: string]: unknown
}

interface MemberLabaAscentTabProps {
  memberId: number | undefined
}

const defaultItem: Omit<LabaAscentRow, 'id' | 'depart_plan' | 'ascent_member'> = {
  ascent_date: '',
  laba_name: '',
  ascent_belay: 'Нижняя',
  ascent_type: 'Онсайт',
}

const validationSchema = Yup.object({
  ascent_date: Yup.string().required('Поле обязательно для заполнения'),
  laba_name: Yup.string().required('Поле обязательно для заполнения'),
  ascent_belay: Yup.string().required('Поле обязательно для заполнения'),
  ascent_type: Yup.string().required('Поле обязательно для заполнения'),
})

export const MemberLabaAscentTab: React.FC<MemberLabaAscentTabProps> = ({ memberId }) => {
  const readOnly = !useIsAdmin()
  // const readOnly = true
  const queryClient = useQueryClient()
  const isMobile = useIsMobile()
  const { isLoading, data } = useFetchMemberLabaAscentList(memberId ?? 0)

  const [rows, setRows] = useEditableRows<LabaAscentRow>(data as LabaAscentRow[] | undefined)
  const [rowModesModel, setRowModesModel] = React.useState<GridRowModesModel>({})

  const handleSaveNewItem = (data: LabaAscentRow) => {
    const { id, isNew, ...postedData } = data
    return apiClient.put(`/api/memberList/${memberId}/labaAscent`, postedData)
  }

  const handleDeleteItem = (id: GridRowId) => () => {
    apiClient
      .delete(`/api/memberList/${memberId}/labaAscent/${id}`)
      .then(() => queryClient.invalidateQueries({ queryKey: ['member', memberId, 'labaAscent'] }))
      .catch(notifyRequestError)
  }

  const handleSaveEditedItem = useCallback(
    (data: LabaAscentRow) => {
      const { id, isNew, ...postedData } = data
      return apiClient.post(`/api/memberList/${memberId}/labaAscent/${id}`, postedData)
    },
    [memberId],
  )

  const renderLabaSelectEditCell = (params: GridRenderEditCellParams<LabaAscentRow, unknown>) => {
    return (
      <SelectEditInputCell
        {...params}
        dictionaryName='laboratoryDictionary'
        nameField='laba_id'
        hook={useFetchLaboratoryDictionaryList}
        secondarySource='rai_name'
      />
    )
  }
  const renderLabaRouteSelectEditCell = (
    params: GridRenderEditCellParams<LabaAscentRow, unknown>,
  ) => {
    const labId = params.row.laba_id
    const hookParams = {
      laboratoryId: typeof labId === 'number' || typeof labId === 'string' ? Number(labId) : null,
    }
    return (
      <SelectEditInputCell
        {...params}
        dictionaryName='laboratoryRouteDictionary'
        nameField='laba_route'
        hook={useFetchLaboratoryRouteDictionaryList}
        secondarySource='labatr_sl'
        hookParams={hookParams}
      />
    )
  }

  const columns: GridColDef<LabaAscentRow, unknown>[] = [
    {
      ...dateColumnType,
      field: 'ascent_date',
      headerName: 'дата',
      width: 120,
      editable: !readOnly,
    },
    {
      field: 'laba_name',
      headerName: 'Лаборатория',
      width: 180,
      editable: !readOnly,
      renderEditCell: renderLabaSelectEditCell,
    },
    {
      field: 'labatr_name',
      headerName: 'Трасса',
      width: 180,
      renderEditCell: renderLabaRouteSelectEditCell,
      editable: !readOnly,
    },
    {
      field: 'labatr_sl',
      headerName: 'Сложность',
      width: 100,
      editable: !readOnly,
      renderEditCell: (props: GridRenderEditCellParams<LabaAscentRow, unknown>) => (
        <GridEditInputCell {...props} disabled className={'roTableInput'} />
      ),
    },
    {
      field: 'ascent_belay',
      headerName: 'Оценка',
      width: 150,
      editable: true,
      type: 'singleSelect',
      valueOptions: ['Уверенно', 'Не уверено'],
    },
    {
      field: 'laba_id',
      headerName: 'laba_id',
      width: 100,
      editable: !readOnly,
    },
    {
      field: 'laba_route',
      headerName: 'laba_route',
      width: 100,
      editable: !readOnly,
    },
  ]
  const fieldToFocus = 'ascent_date'
  const columnVisibilityModel = {
    laba_id: false,
    laba_route: false,
  }

  const processRowUpdate = async (newRow: LabaAscentRow) => {
    validationSchema.validateSync(newRow, { abortEarly: false })
    const handleSave = newRow.isNew ? handleSaveNewItem : handleSaveEditedItem
    await handleSave(newRow)
    await queryClient.invalidateQueries({ queryKey: ['member', memberId, 'labaAscent'] })
  }

  if (!memberId) return null

  if (isMobile) return <MobileMemberLabaAscentTab isLoading={isLoading} data={data} />

  return (
    <EditableTable<LabaAscentRow>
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
