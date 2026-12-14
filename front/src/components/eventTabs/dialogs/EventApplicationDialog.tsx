import {
  Dialog,
  DialogTitle,
  IconButton,
  DialogContent,
  Grid,
  Button,
  DialogActions,
  Box,
  FormControl,
  Typography,
  TextField,
  MenuItem,
  ListItemText,
} from '@mui/material'
import React, { useContext, useState, type Dispatch, type SetStateAction } from 'react'
import CloseIcon from '@mui/icons-material/Close'
import { DatePicker } from '@mui/x-date-pickers'
import apiClient from '../../../api/api'
import { AuthContext } from '../../AuthContext'
import type { AuthContextValue } from '../../AuthContext'
import { format, parseISO } from 'date-fns'
import { useFetchEventDepartmentList } from '../../../queries/eventDepartment'
import { DEPARTMENT_TYPE_ARRAY } from '../../../constants'
import { useIsMobile } from '../../../hooks/useIsMobile'
import type { DepartmentItem } from '../../../types/api'

interface EventApplicationDialogProps {
  eventId: number | undefined | null
  open: boolean
  setOpen: Dispatch<SetStateAction<boolean>>
}

export const EventApplicationDialog: React.FC<EventApplicationDialogProps> = ({
  eventId,
  open,
  setOpen,
}) => {
  const authContext = useContext(AuthContext) as AuthContextValue | undefined
  const currentMemberId = authContext?.userInfo?.memberId ?? 0

  const isMobile = useIsMobile()

  const [department, setDepartment] = useState<string>('')
  const [departmentType, setDepartmentType] = useState<string>('')
  const [start, setStart] = useState<Date | null>(null)
  const [finish, setFinish] = useState<Date | null>(null)

  const handleClose = () => {
    setDepartment('')
    setDepartmentType('')
    setStart(null)
    setFinish(null)
    setOpen(false)
  }

  const { data } = useFetchEventDepartmentList(eventId ?? 0)

  const isSendEnabled = department || (start && finish && departmentType)

  const handleSendApplication = () => {
    let resultDepartmentType = departmentType
    let resultStartDate: Date | string | null | undefined = start
    let resultFinishData: Date | string | null | undefined = finish
    if (department) {
      const departmentData = (data as DepartmentItem[] | undefined)?.find((item) => item.id === Number(department)) || {} as DepartmentItem
      resultDepartmentType = departmentData.depart_tip ?? ''
      resultStartDate = departmentData.depart_dates ?? null
      resultFinishData = departmentData.depart_datef ?? null
    }

    const postData = {
      date_start: resultStartDate ? format(typeof resultStartDate === 'string' ? new Date(resultStartDate) : resultStartDate, 'yyyy-MM-dd') : null,
      date_finish: resultFinishData ? format(typeof resultFinishData === 'string' ? new Date(resultFinishData) : resultFinishData, 'yyyy-MM-dd') : null,
      department_type: resultDepartmentType,
      member: currentMemberId,
    }
    apiClient.put(`/api/eventList/${eventId}/eventApplication`, postData).then((res) => {
      handleClose()
    })
  }

  const handleSelectDepartment = (newValue: string) => () => {
    setDepartment(newValue)
    setDepartmentType('')
    setStart(null)
    setFinish(null)
  }

  const handleSelectManualDepartmentType = (newValue: string) => () => {
    setDepartmentType(newValue)
    setDepartment('')
  }

  const renderMenuItem = (option: DepartmentItem) => {
    const startStr = format(parseISO(option.depart_dates || ''), 'dd.MM.yyyy')
    const endStr = format(parseISO(option.depart_datef || ''), 'dd.MM.yyyy')

    return (
      <MenuItem key={option.id} value={option.id} onClick={handleSelectDepartment(String(option.id))}>
        <ListItemText
          primary={`${option.depart_tip} ${startStr} - ${endStr}`}
          secondary={`Инструктор: ${option.inst_fio}`}
        />
      </MenuItem>
    )
  }

  return (
    <Dialog onClose={handleClose} open={open} maxWidth='sm'>
      <DialogTitle>
        Заявка на участие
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

      <DialogContent sx={{ minWidth: '300px' }}>
        <Box>
          <Typography variant='subtitle1' sx={{ fontWeight: '600' }}>
            Выберите подходящее отделение:
          </Typography>
          <FormControl variant='standard' fullWidth>
            <TextField
              id='outlined-select-currency'
              select
              label='Выберите подходящее отделение'
              value={department}
            >
              {(data as DepartmentItem[] | undefined)?.filter((item) => item.depart_tip !== 'ХЗ').map(renderMenuItem)}
            </TextField>
          </FormControl>
        </Box>
        <Box>
          <Typography variant='subtitle1' sx={{ fontWeight: '600' }}>
            Или укажите желаемый тип отделения и даты заезда/отъезда
          </Typography>
          <FormControl variant='standard' fullWidth sx={{ mt: 1 }}>
            <TextField
              select
              label='Выберите тип отделения'
              value={departmentType}
            >
              {['', ...DEPARTMENT_TYPE_ARRAY].map((option) => (
                <MenuItem
                  key={option}
                  value={option}
                  onClick={handleSelectManualDepartmentType(option)}
                >
                  {option}
                </MenuItem>
              ))}
            </TextField>
          </FormControl>
          <Grid container>
            <Grid size={isMobile ? 12 : 6}>
              <FormControl
                variant='standard'
                fullWidth
                sx={isMobile ? { mt: 1 } : { mt: 1, pr: 1 }}
              >
                <DatePicker
                  label='Дата заезда'
                  value={start}
                  onChange={(newValue) => setStart(newValue)}
                />
              </FormControl>
            </Grid>
            <Grid size={isMobile ? 12 : 6}>
              <FormControl
                variant='standard'
                fullWidth
                sx={isMobile ? { mt: 1 } : { mt: 1, pl: 1 }}
              >
                <DatePicker
                  label='Дата выезда'
                  value={finish}
                  onChange={(newValue) => setFinish(newValue)}
                />
              </FormControl>
            </Grid>
          </Grid>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose}>Отмена</Button>
        <Button
          onClick={handleSendApplication}
          autoFocus
          variant='contained'
          disabled={!isSendEnabled}
        >
          Отправить заявку
        </Button>
      </DialogActions>
    </Dialog>
  )
}
