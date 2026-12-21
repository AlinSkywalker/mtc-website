import CloseIcon from '@mui/icons-material/Close'
import { Button, Checkbox } from '@mui/material'
import Box from '@mui/material/Box'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import FormControl from '@mui/material/FormControl'
import FormControlLabel from '@mui/material/FormControlLabel'
import FormGroup from '@mui/material/FormGroup'
import IconButton from '@mui/material/IconButton'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { enqueueSnackbar } from 'notistack'
import React, { type Dispatch, type SetStateAction } from 'react'
import apiClient from '../../../api/api'
import { useFetchEventDepartmentMemberList } from '../../../queries/eventDepartment'
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker'
import { format } from 'date-fns'
import { SERVER_REQUEST_ERROR } from '../../../constants'

interface PlanAscentAcceptDayDialogProps {
  eventId: number | undefined | null
  departmentId: number | undefined | null
  open: boolean
  setOpen: Dispatch<SetStateAction<boolean>>
  selectedDate: string | undefined | null
  selectedPlan: { id?: number } | null
}

export const PlanAscentAcceptDayDialog: React.FC<PlanAscentAcceptDayDialogProps> = ({
  eventId,
  departmentId,
  open,
  setOpen,
  selectedDate,
  selectedPlan,
}) => {
  const queryClient = useQueryClient()

  const [excludedMemberIds, setExcludedMemberIds] = React.useState(() => new Set<number>())
  const [start, setStart] = React.useState<Date | null>(null)
  const [finish, setFinish] = React.useState<Date | null>(null)

  const members = useFetchEventDepartmentMemberList({
    eventId,
    departmentId,
    selectedDate,
  })

  const participants =
    members.data?.flatMap(({ id, member_id, member_fio }) =>
      typeof member_id === 'number' ? [{ id, memberId: member_id, name: member_fio }] : [],
    ) ?? []

  const handleChange = (memberId: number, checked: boolean) => {
    setExcludedMemberIds((previous) => {
      const next = new Set(previous)
      if (checked) next.delete(memberId)
      else next.add(memberId)
      return next
    })
  }

  const handleClose = () => setOpen(false)

  const accept = useMutation({
    mutationFn: async () => {
      const acceptedMember = new Set(participants.map(({ memberId }) => memberId))
      excludedMemberIds.forEach((memberId) => acceptedMember.delete(memberId))
      await apiClient.post(
        `/api/eventList/${eventId}/department/${departmentId}/plan/${selectedPlan?.id}/accept`,
        {
          acceptedMember: [...acceptedMember],
          start: start ? format(start, 'yyyy-MM-dd HH:mm:ss') : null,
          finish: finish ? format(finish, 'yyyy-MM-dd HH:mm:ss') : null,
        },
      )
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ['event', eventId, 'department', departmentId, 'plan'],
        }),
        queryClient.invalidateQueries({
          queryKey: ['event', eventId, 'department', 'allDepartmentPlan'],
        }),
      ])
      handleClose()
    },
    onError: () => {
      enqueueSnackbar(SERVER_REQUEST_ERROR, { variant: 'error' })
    },
  })

  return (
    <Dialog onClose={handleClose} open={open}>
      <DialogTitle>
        Зачесть восхождение
        <IconButton
          aria-label='close'
          onClick={handleClose}
          sx={(theme) => ({
            position: 'absolute',
            right: 8,
            top: 8,
            color: theme.palette.grey[500],
          })}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ minWidth: '400px' }}>
        <Box sx={{ display: 'flex', margin: '10px 0' }}>
          <FormControl variant='standard'>
            <DateTimePicker
              label='Старт'
              value={start}
              onChange={(newValue) => setStart(newValue)}
            />
          </FormControl>
          <FormControl variant='standard'>
            <DateTimePicker
              label='На вершине'
              value={finish}
              onChange={(newValue) => setFinish(newValue)}
            />
          </FormControl>
        </Box>
        <Box sx={{ display: 'flex' }}>
          <FormControl component='fieldset' variant='standard'>
            <FormGroup>
              {participants.map(({ id, memberId, name }) => (
                <FormControlLabel
                  key={id}
                  control={
                    <Checkbox
                      checked={!excludedMemberIds.has(memberId)}
                      onChange={(_, checked) => handleChange(memberId, checked)}
                    />
                  }
                  label={name}
                />
              ))}
            </FormGroup>
          </FormControl>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose}>Отмена</Button>
        <Button
          onClick={() => accept.mutate()}
          disabled={
            !eventId || !departmentId || !selectedPlan?.id || !members.isSuccess || accept.isPending
          }
          autoFocus
        >
          Зачесть
        </Button>
      </DialogActions>
    </Dialog>
  )
}
