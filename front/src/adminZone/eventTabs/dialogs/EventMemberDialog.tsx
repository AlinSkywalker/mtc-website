import { handleAsync } from '../../../utils/asyncAction'
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  TextField,
  MenuItem,
  Typography,
  Button,
  IconButton,
} from '@mui/material'
import React, { type ChangeEvent } from 'react'
import CloseIcon from '@mui/icons-material/Close'
import { useForm, Controller } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as Yup from 'yup'
import { useFetchMemberList } from '../../../queries/member'
import apiClient from '../../../api/api'
import { useQueryClient } from '@tanstack/react-query'
import type { EventMemberItem, MemberItem } from '../../../types/api'

interface EventMemberDialogProps {
  eventId: number | undefined | null
  open: boolean
  onClose: () => void
  editingItem?: EventMemberItem | null
}

interface EventMemberFormData {
  fio: string
  eventmemb_memb: string | number
  eventmemb_dates: string
  eventmemb_datef: string
  eventmemb_nstrah: boolean
  eventmemb_nmed: boolean
  eventmemb_role: string
  eventmemb_pred: number
  eventmemb_gen: boolean
  strah_file: FileList | null
  med_file: FileList | null
}

const validationSchema = Yup.object({
  fio: Yup.string().required('Поле обязательно для заполнения'),
  eventmemb_memb: Yup.mixed<string | number>().defined(),
  eventmemb_dates: Yup.string().required('Поле обязательно для заполнения'),
  eventmemb_datef: Yup.string().required('Поле обязательно для заполнения'),
  eventmemb_nstrah: Yup.boolean().defined(),
  eventmemb_nmed: Yup.boolean().defined(),
  eventmemb_role: Yup.string().defined(),
  eventmemb_pred: Yup.number().defined(),
  eventmemb_gen: Yup.boolean().defined(),
  strah_file: Yup.mixed<FileList>().nullable().defined(),
  med_file: Yup.mixed<FileList>().nullable().defined(),
}).test('datef-after-dates', (values, context) => {
  if (!values.eventmemb_dates || !values.eventmemb_datef) return true
  return (
    new Date(values.eventmemb_datef) >= new Date(values.eventmemb_dates) ||
    context.createError({
      path: 'eventmemb_datef',
      message: 'Дата выезда не может быть раньше даты заезда',
    })
  )
})

const defaultValues: Omit<EventMemberFormData, 'strah_file' | 'med_file'> = {
  fio: '',
  eventmemb_memb: '',
  eventmemb_dates: '',
  eventmemb_datef: '',
  eventmemb_nstrah: false,
  eventmemb_nmed: false,
  eventmemb_role: 'Участник',
  eventmemb_pred: 0,
  eventmemb_gen: false,
}

export const EventMemberDialog: React.FC<EventMemberDialogProps> = ({
  eventId,
  open,
  onClose,
  editingItem,
}) => {
  const isEdit = !!editingItem

  const queryClient = useQueryClient()

  const {
    handleSubmit,
    control,
    setValue,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<EventMemberFormData>({
    defaultValues: { ...defaultValues, strah_file: null, med_file: null },
    resolver: yupResolver(validationSchema),
  })

  const { data: members } = useFetchMemberList() as {
    data: (MemberItem & { alprazr?: string; skali?: string; ledu?: string })[] | undefined
  }

  React.useEffect(() => {
    if (open) {
      if (isEdit && editingItem) {
        reset({
          fio: editingItem.fio || '',
          eventmemb_memb: editingItem.eventmemb_memb || '',
          eventmemb_dates: editingItem.eventmemb_dates || '',
          eventmemb_datef: editingItem.eventmemb_datef || '',
          eventmemb_nstrah: !!editingItem.eventmemb_nstrah,
          eventmemb_nmed: !!editingItem.eventmemb_nmed,
          eventmemb_role: editingItem.eventmemb_role || 'Участник',
          eventmemb_pred: editingItem.eventmemb_pred || 0,
          eventmemb_gen: !!editingItem.eventmemb_gen,
          strah_file: null,
          med_file: null,
        })
      } else {
        reset({ ...defaultValues, strah_file: null, med_file: null })
      }
    } else {
      reset({ ...defaultValues, strah_file: null, med_file: null })
    }
  }, [open, isEdit, editingItem, reset])

  const handleClose = () => {
    reset({ ...defaultValues, strah_file: null, med_file: null })
    onClose()
  }

  const onSubmit = async (data: EventMemberFormData) => {
    const { fio, eventmemb_memb, ...restData } = data
    const isDatesChanged =
      isEdit &&
      (data.eventmemb_dates !== (editingItem?.eventmemb_dates || '') ||
        data.eventmemb_datef !== (editingItem?.eventmemb_datef || ''))
    const postedData = {
      ...restData,
      fio,
      eventmemb_memb: eventmemb_memb || editingItem?.eventmemb_memb,
      id: isEdit ? editingItem?.id : undefined,
      isNew: !isEdit,
      isDatesChanged,
    }

    const formData = new FormData()
    formData.append('data', JSON.stringify(postedData))

    if (data.strah_file?.[0]) {
      formData.append('strah_file', data.strah_file[0])
    }
    if (data.med_file?.[0]) {
      formData.append('med_file', data.med_file[0])
    }

    const url = isEdit
      ? `/api/eventList/${eventId}/member/${editingItem?.id}`
      : `/api/eventList/${eventId}/member`
    const method = isEdit ? 'post' : 'put'

    await apiClient[method](url, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    await queryClient.invalidateQueries({ queryKey: ['event', eventId, 'member'] })
    handleClose()
  }

  return (
    <Dialog onClose={handleClose} open={open} maxWidth='sm' fullWidth>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center' }}>
        <Typography variant='h6' sx={{ pr: 1 }}>
          {isEdit ? 'Редактировать участника' : 'Добавить участника'}
        </Typography>
        <IconButton
          aria-label='close'
          onClick={handleClose}
          sx={(theme) => ({
            position: 'absolute',
            right: 8,
            color: theme.palette.grey[500],
          })}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <form onSubmit={handleAsync(handleSubmit(onSubmit))}>
        <DialogContent>
          <Box sx={{ mb: 2 }}>
            <Typography variant='subtitle2' sx={{ fontWeight: '600', mb: 0.5 }}>
              ФИО *
            </Typography>
            <Controller
              name='fio'
              control={control}
              render={({ field }) => (
                <TextField
                  select
                  fullWidth
                  {...field}
                  error={!!errors.fio}
                  helperText={errors.fio?.message}
                  onChange={(e) => {
                    const selectedMember = members?.find((m) => m.fio === e.target.value)
                    setValue('eventmemb_memb', selectedMember?.id || '')
                    field.onChange(e)
                  }}
                >
                  <MenuItem value='' disabled>
                    Выберите
                  </MenuItem>
                  {members?.map((member) => {
                    const secondary = [member.alprazr, member.skali, member.ledu]
                      .filter(Boolean)
                      .join(', ')
                    return (
                      <MenuItem key={member.id} value={member.fio}>
                        {member.fio}
                        {secondary && (
                          <Typography variant='caption' sx={{ color: 'text.secondary', ml: 1 }}>
                            ({secondary})
                          </Typography>
                        )}
                      </MenuItem>
                    )
                  })}
                </TextField>
              )}
            />
          </Box>

          <Box sx={{ mb: 2 }}>
            <Typography variant='subtitle2' sx={{ fontWeight: '600', mb: 0.5 }}>
              Дата заезда *
            </Typography>
            <Controller
              name='eventmemb_dates'
              control={control}
              render={({ field }) => (
                <TextField
                  type='date'
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                  {...field}
                  error={!!errors.eventmemb_dates}
                  helperText={errors.eventmemb_dates?.message}
                  onChange={field.onChange}
                />
              )}
            />
          </Box>

          <Box sx={{ mb: 2 }}>
            <Typography variant='subtitle2' sx={{ fontWeight: '600', mb: 0.5 }}>
              Дата выезда *
            </Typography>
            <Controller
              name='eventmemb_datef'
              control={control}
              render={({ field }) => (
                <TextField
                  type='date'
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                  {...field}
                  error={!!errors.eventmemb_datef}
                  helperText={errors.eventmemb_datef?.message}
                  onChange={field.onChange}
                />
              )}
            />
          </Box>

          <Box sx={{ mb: 2 }}>
            <Typography variant='subtitle2' sx={{ fontWeight: '600', mb: 0.5 }}>
              Роль *
            </Typography>
            <Controller
              name='eventmemb_role'
              control={control}
              render={({ field }) => (
                <TextField
                  select
                  fullWidth
                  {...field}
                  error={!!errors.eventmemb_role}
                  helperText={errors.eventmemb_role?.message}
                  onChange={field.onChange}
                >
                  {['Участник', 'Инструктор', 'Стажёр', 'Турист', 'Спортсмен'].map((role) => (
                    <MenuItem key={role} value={role}>
                      {role}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />
          </Box>

          <Box sx={{ mb: 2 }}>
            <Typography variant='subtitle2' sx={{ fontWeight: '600', mb: 0.5 }}>
              Оплата
            </Typography>
            <Controller
              name='eventmemb_pred'
              control={control}
              render={({ field }) => (
                <TextField
                  type='number'
                  fullWidth
                  {...field}
                  onChange={(e) => field.onChange(Number(e.target.value))}
                />
              )}
            />
          </Box>

          <Box sx={{ mb: 2 }}>
            <Controller
              name='eventmemb_nstrah'
              control={control}
              render={({ field }) => (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <input
                    type='checkbox'
                    checked={field.value}
                    onChange={field.onChange}
                    style={{ width: 20, height: 20, cursor: 'pointer' }}
                  />
                  <Typography>Страховка</Typography>
                </Box>
              )}
            />
          </Box>

          <Box sx={{ mb: 2 }}>
            <Controller
              name='eventmemb_nmed'
              control={control}
              render={({ field }) => (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <input
                    type='checkbox'
                    checked={field.value}
                    onChange={field.onChange}
                    style={{ width: 20, height: 20, cursor: 'pointer' }}
                  />
                  <Typography>Справка</Typography>
                </Box>
              )}
            />
          </Box>

          <Box sx={{ mb: 2 }}>
            <Controller
              name='eventmemb_gen'
              control={control}
              render={({ field }) => (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <input
                    type='checkbox'
                    checked={field.value}
                    onChange={field.onChange}
                    style={{ width: 20, height: 20, cursor: 'pointer' }}
                  />
                  <Typography>Проживание по полу</Typography>
                </Box>
              )}
            />
          </Box>

          <Box sx={{ mb: 2 }}>
            <Typography variant='subtitle2' sx={{ fontWeight: '600', mb: 0.5 }}>
              Файл страховки
            </Typography>
            <Controller
              name='strah_file'
              control={control}
              render={({ field }) => (
                <TextField
                  type='file'
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => {
                    field.onChange(e.target.files)
                  }}
                  InputProps={{
                    endAdornment: field.value?.[0] ? (
                      <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                        {(field.value as FileList | null)?.[0]?.name}
                      </Typography>
                    ) : null,
                  }}
                />
              )}
            />
          </Box>

          <Box sx={{ mb: 2 }}>
            <Typography variant='subtitle2' sx={{ fontWeight: '600', mb: 0.5 }}>
              Файл справки
            </Typography>
            <Controller
              name='med_file'
              control={control}
              render={({ field }) => (
                <TextField
                  type='file'
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => {
                    field.onChange(e.target.files)
                  }}
                  InputProps={{
                    endAdornment: field.value?.[0] ? (
                      <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                        {(field.value as FileList | null)?.[0]?.name}
                      </Typography>
                    ) : null,
                  }}
                />
              )}
            />
          </Box>
        </DialogContent>

        <DialogActions>
          <Button onClick={handleClose}>Отмена</Button>
          <Button type='submit' variant='contained' disabled={isSubmitting}>
            {isEdit ? 'Сохранить' : 'Добавить'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
