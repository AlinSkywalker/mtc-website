import { useState, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  IconButton,
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableBody,
  TableCell,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material'
import { ChevronLeft, ChevronRight, Plus, Pencil, X, MessageSquare } from 'lucide-react'
import { format, addDays, parseISO } from 'date-fns'
import apiClient from '../../api/api'
import { useAuth } from '../../hooks/useAuth'
import type { EventItem } from '../../types/api'
import { Status } from '../publicEvent/Status'
import { entryLabel, eventClock, overdue, type Day, type Editor } from './journal'
import { JournalDialog } from './JournalDialog'

const frozen = {
  position: 'sticky',
  left: 0,
  bgcolor: 'background.paper',
  zIndex: 1,
  width: { xs: 126, md: 240 },
  minWidth: { xs: 126, md: 200 },
  overflowWrap: 'anywhere',
}

export function CommunicationJournal({ event }: { event: EventItem<Date> }) {
  const timezone = event.timezone || 'Europe/Moscow'
  const [now, setNow] = useState(() => eventClock(timezone))
  useEffect(() => {
    const timer = setInterval(() => setNow(eventClock(timezone)), 10000)
    return () => clearInterval(timer)
  }, [timezone])
  const today = now.slice(0, 10)
  const [selected, setSelected] = useState(today)
  const date = selected
  const { userInfo } = useAuth()
  const url = `/api/eventList/${event.id}/departments/allDepartmentPlanJournal/${date}`
  const queryKey = ['event', event.id, 'journal', date, userInfo.id]
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey,
    queryFn: async () => (await apiClient.get<Day>(url, { params: { view: 'day' } })).data,
    refetchInterval: 30000,
  })
  const [editor, setEditor] = useState<Editor>()
  const times = data ? [...data.standardTimes, ...data.extraTimes].sort() : []
  function move(days: number) {
    setSelected(format(addDays(parseISO(date), days), 'yyyy-MM-dd'))
  }
  return (
    <Box sx={{ py: 2 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexWrap: 'wrap', mb: 2 }}>
        <IconButton aria-label='Предыдущий день' onClick={() => move(-1)}>
          <ChevronLeft />
        </IconButton>
        <TextField
          label='Дата журнала'
          type='date'
          size='small'
          value={date}
          onChange={(e) => {
            if (e.target.validity.valid && e.target.value.length === 10) setSelected(e.target.value)
          }}
        />
        <IconButton aria-label='Следующий день' onClick={() => move(1)}>
          <ChevronRight />
        </IconButton>
        <Button onClick={() => setSelected(today)}>Сегодня</Button>
        <Typography variant='body2' color='text.secondary' sx={{ ml: 'auto' }}>
          {timezone} · {now.slice(11)}
        </Typography>
      </Box>
      {isLoading && <CircularProgress />}
      {isError && (
        <Alert severity='error' action={<Button onClick={() => void refetch()}>Повторить</Button>}>
          Не удалось обновить журнал
        </Alert>
      )}
      {data &&
        (!data.departments.length ? (
          <Status empty='На выбранную дату нет отделений с подходящим планом.' />
        ) : (
          <TableContainer
            sx={{ maxHeight: '65vh', border: 1, borderColor: 'divider', borderRadius: 2 }}
          >
            <Table
              stickyHeader
              size='small'
              aria-label='Журнал связи'
              sx={{ '& th, & td': { p: 1, borderRight: 1, borderColor: 'divider' } }}
            >
              <TableHead>
                <TableRow>
                  <TableCell sx={{ ...frozen, zIndex: 3 }}>Отделение</TableCell>
                  <TableCell sx={{ display: { xs: 'none', md: 'table-cell' }, minWidth: 170 }}>
                    Маршрут / план
                  </TableCell>
                  {times.map((time) => (
                    <TableCell
                      key={time}
                      align='center'
                      sx={{ minWidth: 100, whiteSpace: 'nowrap' }}
                    >
                      {time}
                      {data.canEdit &&
                        data.extraTimes.includes(time) &&
                        !data.entries.some((e) => e.comm_time.slice(11, 16) === time) && (
                          <IconButton
                            size='small'
                            aria-label={'Удалить время ' + time}
                            onClick={() => setEditor({ time })}
                          >
                            <X size={16} />
                          </IconButton>
                        )}
                    </TableCell>
                  ))}
                  {data.canEdit && (
                    <TableCell align='center'>
                      <Button
                        variant='contained'
                        aria-label='Добавить время связи'
                        onClick={() => setEditor({})}
                        sx={{ minWidth: 40 }}
                      >
                        <Plus size={20} />
                      </Button>
                    </TableCell>
                  )}
                </TableRow>
              </TableHead>
              <TableBody>
                {data.departments.map((department) => {
                  const plans = department.plans.map((plan) => plan.label).join('; ')
                  return (
                    <TableRow key={department.id}>
                      <TableCell component='th' scope='row' sx={{ ...frozen, bgcolor: '#eef3f8' }}>
                        <Typography fontWeight={700}>{department.name}</Typography>
                        <Typography
                          variant='body2'
                          fontWeight={600}
                          display={{ xs: 'block', md: 'none' }}
                        >
                          {plans}
                        </Typography>
                      </TableCell>
                      <TableCell
                        sx={{
                          display: { xs: 'none', md: 'table-cell' },
                          bgcolor: '#eef3f8',
                          fontWeight: 600,
                        }}
                      >
                        {plans}
                      </TableCell>
                      {times.map((time) => {
                        const entries = data.entries.filter(
                          (e) => e.dept_id === department.id && e.comm_time.slice(11, 16) === time,
                        )
                        const missed = entries.some(
                          (e) => e.no_contact || e.direction === 'Пропуск',
                        )
                        const late = !entries.length && overdue(date, time, now)
                        const label = department.name + ' ' + time
                        return (
                          <TableCell
                            key={time}
                            align='center'
                            sx={{
                              bgcolor: missed
                                ? '#ffe1dd'
                                : entries.length
                                  ? '#def4e7'
                                  : late
                                    ? '#fff1bf'
                                    : undefined,
                              color: missed ? '#9e291e' : entries.length ? '#18563c' : undefined,
                            }}
                          >
                            {entries.length ? (
                              entries.map((entry) => {
                                const detail = [
                                  department.plans.find((p) => p.id === entry.plan)?.label,
                                  entry.place_fact,
                                  entry.comment,
                                ]
                                  .filter(Boolean)
                                  .join(' · ')
                                return (
                                  <Box
                                    key={entry.id}
                                    sx={{
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      gap: 0.5,
                                      overflowWrap: 'anywhere',
                                    }}
                                  >
                                    <Tooltip title={detail}>
                                      <Box component='span' tabIndex={0}>
                                        {entryLabel(entry)}{' '}
                                        {entry.comment && <MessageSquare size={14} />}
                                      </Box>
                                    </Tooltip>
                                    {data.canEdit && (
                                      <IconButton
                                        size='small'
                                        aria-label={'Изменить ' + label}
                                        onClick={() => setEditor({ department, time, entry })}
                                      >
                                        <Pencil size={16} />
                                      </IconButton>
                                    )}
                                  </Box>
                                )
                              })
                            ) : data.canEdit ? (
                              <IconButton
                                aria-label={'Добавить запись ' + label}
                                onClick={() => setEditor({ department, time })}
                              >
                                <Plus size={20} />
                              </IconButton>
                            ) : (
                              '—'
                            )}
                          </TableCell>
                        )
                      })}
                      {data.canEdit && <TableCell />}
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </TableContainer>
        ))}
      {editor && data?.canEdit && (
        <JournalDialog
          editor={editor}
          date={date}
          url={url}
          queryKey={queryKey}
          onClose={() => setEditor(undefined)}
        />
      )}
    </Box>
  )
}
