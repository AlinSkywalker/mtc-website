import { handleAsync, notifyRequestError } from '../../utils/asyncAction'
import { useEditableRows } from '../useEditableRows'
import { use, useState } from 'react'
import { Button, Grid, Link } from '@mui/material'
import { useNavigate } from 'react-router-dom'
import apiClient from '../../api/api'
import { useQueryClient } from '@tanstack/react-query'
import { EditableTable } from '../EditableTable'
import { dateColumnType } from '../dataGridCell/GridEditDateCell'
import { useFetchMembershipApplicationList } from '../../queries/membershipApplication'
import { AuthContext } from '../../components/AuthContext'
import { useIsMainAdmin } from '../../hooks/useIsAdmin'
import type { GridRowModesModel, GridCellParams, GridColDef } from '@mui/x-data-grid'

interface MembershipApplicationRow {
  id: number
  member_id?: number | null
  status?: 'Новая' | 'Принято' | 'Отклонено'
  voting_results?: Record<number, 'yes' | 'no'> | null
  payment_confirmed: number
  created_date?: string
  updated_date?: string
  fio?: string
  votingResultsWithFio?: string
  isNew?: boolean
  error?: boolean
  errors?: Array<{ path: string; message: string }>
  background_color?: string
  [key: string]: unknown
}

interface DefaultItem {
  fio: string
  [key: string]: unknown
}

const defaultItem: DefaultItem = {
  fio: '',
}

export const MembershipApplicationListTable = () => {
  const { isLoading, data } = useFetchMembershipApplicationList()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const authContext = use(AuthContext)
  const memberId = authContext?.userInfo?.memberId ?? 0

  const handleClickName = (id: number) => () => {
    void navigate(`/crm/member/${id}`)
  }

  const [rows, setRows] = useEditableRows<MembershipApplicationRow>(
    data as MembershipApplicationRow[] | undefined,
  )
  const [rowModesModel, setRowModesModel] = useState<GridRowModesModel>({})

  const handleDeleteItem = (id: string | number) => () => {
    apiClient
      .delete(`/api/applicationList/${id}`)
      .then(() => queryClient.invalidateQueries({ queryKey: ['applicationList'] }))
      .catch(notifyRequestError)
  }

  const renderMemberLink = (params: GridCellParams<MembershipApplicationRow, unknown>) => {
    const link = (params.value as string) ?? ''

    return (
      <Link onClick={handleClickName(params.row.member_id as number)} sx={{ cursor: 'pointer' }}>
        {link}
      </Link>
    )
  }
  const [isVoting, setIsVoting] = useState(false)

  const isMainAdmin = useIsMainAdmin()

  const submitApplicationAction = async (id: number, action: string) => {
    setIsVoting(true)
    try {
      await apiClient.post(`/api/membershipApplication/${id}/${action}`)
      await queryClient.invalidateQueries({ queryKey: ['membershipApplication'] })
    } finally {
      setIsVoting(false)
    }
  }

  const handleVote = (id: number, vote: 'yes' | 'no') => () =>
    submitApplicationAction(id, `vote/${vote}`)

  const handleConfirmPayment = (id: number) => () => submitApplicationAction(id, 'confirmPayment')

  const renderAcceptButtonCell = (params: GridCellParams<MembershipApplicationRow, unknown>) => {
    const votingResults = params.row.voting_results as Record<number, string> | undefined
    if (!votingResults?.[memberId]) {
      return (
        <Grid
          container
          alignItems={'center'}
          sx={{ height: '100%', width: '100%' }}
          justifyContent='center'
        >
          <Button
            size='small'
            variant='contained'
            onClick={handleAsync(handleVote(params.row.id, 'yes'))}
            sx={{ mr: 2 }}
            disabled={isVoting}
          >
            ЗА
          </Button>
          <Button
            size='small'
            variant='contained'
            onClick={handleAsync(handleVote(params.row.id, 'no'))}
            disabled={isVoting}
          >
            ПРОТИВ
          </Button>
        </Grid>
      )
    }
  }

  const renderConfirmPaymentButtonCell = (
    params: GridCellParams<MembershipApplicationRow, unknown>,
  ) => {
    if (params.row.payment_confirmed !== 1 && isMainAdmin) {
      return (
        <Button
          size='small'
          variant='contained'
          onClick={handleAsync(handleConfirmPayment(params.row.id))}
          disabled={isVoting}
        >
          Подтвердить оплату
        </Button>
      )
    }
  }

  const columns: GridColDef<MembershipApplicationRow, unknown>[] = [
    {
      ...dateColumnType,
      field: 'created_date',
      headerName: 'Дата',
      width: 150,
      editable: true,
    },
    {
      field: 'fio',
      headerName: 'ФИО',
      width: 250,
      renderCell: renderMemberLink,
      editable: true,
    },
    {
      field: 'status',
      headerName: 'Статус заявки',
      width: 250,
      editable: true,
    },
    {
      field: 'vote',
      headerName: 'Голосование',
      width: 225,
      renderCell: renderAcceptButtonCell,
    },
    {
      field: 'confirm_payment',
      headerName: '',
      width: 202,
      renderCell: renderConfirmPaymentButtonCell,
    },
    {
      field: 'votingResultsWithFio',
      headerName: 'Результаты голосования',
      width: 250,
      editable: false,
    },
  ]
  const fieldToFocus = 'event_name'
  const columnVisibilityModel = {
    memb_city: false,
  }

  const processRowUpdate = async (
    _newRow: MembershipApplicationRow,
    _oldRow: MembershipApplicationRow,
  ) => {}

  return (
    <EditableTable<MembershipApplicationRow>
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
      readOnly
    />
  )
}
