import React, { useContext, useState } from 'react'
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

  const authContext = useContext(AuthContext)
  const memberId = authContext?.userInfo?.memberId ?? 0

  const handleClickName = (id: number) => () => {
    navigate(`/crm/member/${id}`)
  }

  const [rows, setRows] = useState<MembershipApplicationRow[]>(data as unknown as MembershipApplicationRow[])
  const [rowModesModel, setRowModesModel] = useState<GridRowModesModel>({})

  React.useEffect(() => {
    setRows(data as unknown as MembershipApplicationRow[])
  }, [data])

  const handleDeleteItem = (id: number) => () => {
    apiClient.delete(`/api/applicationList/${id}`).then(() => {
      queryClient.invalidateQueries({ queryKey: ['applicationList'] })
    })
  }

  const renderMemberLink = (params: GridCellParams) => {
    const link = (params.value as string) ?? ''

    return (
      <Link onClick={handleClickName(params.row.member_id as number)} sx={{ cursor: 'pointer' }}>
        {link}
      </Link>
    )
  }
  const [isVoting, setIsVoting] = useState(false)

  const isMainAdmin = useIsMainAdmin()

  const handleVote = (id: number, vote: 'yes' | 'no') => () => {
    setIsVoting(true)
    return apiClient
      .post(`/api/membershipApplication/${id}/vote/${vote}`)
      .then(() => {
        queryClient.invalidateQueries({
          queryKey: ['membershipApplication'],
        })
        setIsVoting(false)
      })
      .catch(() => {
        setIsVoting(false)
      })
  }

  const handleConfirmPayment = (id: number) => () => {
    setIsVoting(true)
    return apiClient
      .post(`/api/membershipApplication/${id}/confirmPayment`)
      .then(() => {
        queryClient.invalidateQueries({
          queryKey: ['membershipApplication'],
        })
        setIsVoting(false)
      })
      .catch(() => {
        setIsVoting(false)
      })
  }

  const renderAcceptButtonCell = (params: GridCellParams) => {
    const buttonElement = React.useRef<HTMLButtonElement>(null)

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
            onClick={handleVote(params.row.id as number, 'yes')}
            ref={buttonElement}
            sx={{ mr: 2 }}
            disabled={isVoting}
          >
            ЗА
          </Button>
          <Button
            size='small'
            variant='contained'
            onClick={handleVote(params.row.id as number, 'no')}
            ref={buttonElement}
            disabled={isVoting}
          >
            ПРОТИВ
          </Button>
        </Grid>
      )
    }
  }

  const renderConfirmPaymentButtonCell = (params: GridCellParams) => {
    const buttonElement = React.useRef<HTMLButtonElement>(null)

    if ((params.row.payment_confirmed as number) !== 1 && isMainAdmin) {
      return (
        <Button
          size='small'
          variant='contained'
          onClick={handleConfirmPayment(params.row.id as number)}
          ref={buttonElement}
          disabled={isVoting}
        >
          Подтвердить оплату
        </Button>
      )
    }
  }

  const columns: GridColDef[] = [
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

  const processRowUpdate = async (_newRow: MembershipApplicationRow, _oldRow: MembershipApplicationRow) => { }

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
      handleDeleteItem={handleDeleteItem as any}
      readOnly
    />
  )
}
