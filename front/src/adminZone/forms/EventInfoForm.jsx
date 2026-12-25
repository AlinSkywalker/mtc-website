import { useEffect } from 'react'
import { useForm, Controller } from 'react-hook-form'
import TextField from '@mui/material/TextField'
import Button from '@mui/material/Button'
import CardContent from '@mui/material/CardContent'
import Grid from '@mui/material/Grid'
import Container from '@mui/material/Container'
import apiClient from '../../api/api'
import { DatePicker } from '@mui/x-date-pickers/DatePicker'
import { format } from 'date-fns'
import { Autocomplete, CircularProgress } from '@mui/material'
import { MuiColorInput } from 'mui-color-input'

import { yupResolver } from '@hookform/resolvers/yup'
import * as Yup from 'yup'
import { useIsMobile } from '../../hooks/useIsMobile'
import { useSnackbar } from 'notistack'
import { SERVER_REQUEST_ERROR } from '../../constants'
import { useQueryClient } from '@tanstack/react-query'

const defaultValues = {
  id: 0,
  event_name: '',
  event_base: 0,
  timezone: 'Europe/Moscow',
  event_start: null,
  event_finish: null,
  event_st: 0,
  event_ob: 0,
  event_desc: '',
  ob_fio: '',
  st_fio: '',
  base_name: '',
  ob: { fio: '', id: 0 },
  st: { fio: '', id: 0 },
  base: { base_name: '', id: 0 },
  raion: { rai_name: '', id: 0 },
  price: '',
  price_sport: '',
  price_tourist: '',
  raion_id_list: [],
  raion_name: '',
}

const validationSchema = Yup.object({
  event_name: Yup.string().required('Поле обязательно для заполнения'),
  event_start: Yup.string().required('Поле обязательно для заполнения'),
  event_finish: Yup.string().required('Поле обязательно для заполнения'),
  ob: Yup.object()
    .test({
      name: 'notSt',
      exclusive: false,
      params: {},
      message: 'ОБ не может совпадать с СТ',
      test: (value, context) => value?.id != context.parent.st?.id,
    })
    .required('Поле обязательно для заполнения'),
  st: Yup.object()
    .test({
      name: 'notOb',
      exclusive: false,
      params: {},
      message: 'ОБ не может совпадать с СТ',
      test: (value, context) => value?.id != context.parent.ob?.id,
    })
    .required('Поле обязательно для заполнения'),
  raion: Yup.object().required('Поле обязательно для заполнения'),
})

export const EventInfoForm = ({ eventData: data, isLoading, readOnly }) => {
  const queryClient = useQueryClient()
  const isMobile = useIsMobile()
  const { enqueueSnackbar } = useSnackbar()
  const {
    handleSubmit,
    formState: { errors, dirtyFields },
    control,
    reset,
  } = useForm({ defaultValues, resolver: yupResolver(validationSchema) })

  useEffect(() => {
    data && reset(data)
  }, [data, reset])

  const isDirty = !!Object.keys(dirtyFields).length
  const handleSave = async (data, e) => {
    e.preventDefault()
    try {
      await apiClient.post(`/api/eventList/${data.id}`, {
        ...data,
        event_start: format(data.event_start, 'yyyy-MM-dd'),
        event_finish: format(data.event_finish, 'yyyy-MM-dd'),
      })
      await queryClient.invalidateQueries({ queryKey: ['event', data.id] })
      await queryClient.invalidateQueries({ queryKey: ['eventList'] })
    } catch {
      enqueueSnackbar(SERVER_REQUEST_ERROR, {
        variant: 'error',
        autoHideDuration: 5000,
      })
    }
  }
  const handleReset = () => {
    reset(data)
  }

  if (isLoading) {
    return (
      <Container
        maxWidth={false}
        sx={{ height: '100vh', backgroundColor: { xs: '#fff', md: '#f4f4f4' } }}
      >
        <CircularProgress />
      </Container>
    )
  }
  return (
    <CardContent>
      <form onSubmit={handleSubmit(handleSave)}>
        <Grid container flexDirection='row' spacing={2}>
          <Grid container size={12} direction={'row'}>
            <Grid size={isMobile ? 12 : 4}>
              <Controller
                name='event_name'
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    variant='outlined'
                    label='Название'
                    fullWidth
                    error={errors[field.name]}
                    helperText={errors[field.name]?.message}
                    disabled={readOnly}
                  />
                )}
              />
            </Grid>
            <Grid size={isMobile ? 12 : 4}>
              <Controller
                name='event_start'
                control={control}
                render={({ field }) => (
                  <DatePicker
                    disabled={readOnly}
                    label='Дата начала'
                    {...field}
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        error: errors[field.name],
                        helperText: errors[field.name]?.message,
                      },
                    }}
                  />
                )}
              />
            </Grid>

            <Grid size={isMobile ? 12 : 4}>
              <Controller
                name='event_finish'
                control={control}
                render={({ field }) => (
                  <DatePicker
                    disabled={readOnly}
                    label='Дата окончания'
                    {...field}
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        error: errors[field.name],
                        helperText: errors[field.name]?.message,
                      },
                    }}
                  />
                )}
              />
            </Grid>
          </Grid>
          <Grid size={isMobile ? 12 : 4}>
            <Controller
              name='timezone'
              control={control}
              render={({ field }) => (
                <Autocomplete
                  disableClearable
                  disabled={readOnly}
                  options={['UTC', ...Intl.supportedValuesOf('timeZone')]}
                  value={field.value}
                  onChange={(_, value) => field.onChange(value)}
                  renderInput={(params) => (
                    <TextField {...params} label='Часовой пояс мероприятия' />
                  )}
                />
              )}
            />
          </Grid>
          <Grid size={12}>
            <Controller
              name='event_desc'
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  variant='outlined'
                  label='Описание (видно на карточке в списке событий)'
                  fullWidth
                  disabled={readOnly}
                  multiline
                  minRows={2}
                />
              )}
            />
          </Grid>
          <Grid size={12}>
            <Controller
              name='event_full_desc'
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  variant='outlined'
                  label='Полное описание (видно внутри карточки события)'
                  fullWidth
                  disabled={readOnly}
                  multiline
                  minRows={2}
                />
              )}
            />
          </Grid>
          <Grid size={isMobile ? 12 : 4}>
            <Controller
              name='price'
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  variant='outlined'
                  label='Путевка на учебную смену'
                  fullWidth
                  error={errors[field.name]}
                  helperText={errors[field.name]?.message}
                  type='number'
                  disabled={readOnly}
                />
              )}
            />
            <Controller
              name='price_tourist'
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  variant='outlined'
                  label='Предоплата учебной смены'
                  fullWidth
                  error={errors[field.name]}
                  helperText={errors[field.name]?.message}
                  type='number'
                  disabled={readOnly}
                  sx={{ marginTop: 2 }}
                />
              )}
            />
            <Controller
              name='price_desc'
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  variant='outlined'
                  label='Что входит в путевку на учебную смену'
                  fullWidth
                  multiline
                  minRows={2}
                  disabled={readOnly}
                  sx={{ marginTop: 2 }}
                />
              )}
            />
          </Grid>
          <Grid size={isMobile ? 12 : 4}>
            <Controller
              name='price_sport'
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  variant='outlined'
                  label='Путевка на спортивную смену'
                  fullWidth
                  error={errors[field.name]}
                  helperText={errors[field.name]?.message}
                  type='number'
                  disabled={readOnly}
                />
              )}
            />
            <Controller
              name='sport_prepayment'
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  variant='outlined'
                  label='Предоплата спортивной смены'
                  fullWidth
                  error={errors[field.name]}
                  helperText={errors[field.name]?.message}
                  type='number'
                  disabled={readOnly}
                  sx={{ marginTop: 2 }}
                />
              )}
            />
            <Controller
              name='price_sport_desc'
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  variant='outlined'
                  label='Что входит в путевку на спортивную смену'
                  fullWidth
                  multiline
                  minRows={2}
                  disabled={readOnly}
                  sx={{ marginTop: 2 }}
                />
              )}
            />
          </Grid>
          <Grid size={isMobile ? 12 : 4}>
            <Controller
              name='price_tourist_desc'
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  variant='outlined'
                  label='Условия оплаты и отмены'
                  fullWidth
                  multiline
                  minRows={2}
                  disabled={readOnly}
                />
              )}
            />
          </Grid>
          <Grid size={isMobile ? 12 : 4}>
            <Controller
              name='background_color'
              control={control}
              render={({ field }) => (
                <MuiColorInput
                  value={field.value || '#ffffff'}
                  onChange={field.onChange}
                  disabled={readOnly}
                  fullWidth
                  label='Цвет мероприятия'
                  placeholder='Цвет мероприятия'
                />
              )}
            />
          </Grid>
        </Grid>
        <Grid container sx={{ marginTop: 2 }}>
          <Grid>
            <Button variant='text' type='button' disabled={!isDirty} onClick={handleReset}>
              Отменить
            </Button>
          </Grid>
          <Grid>
            <Button variant='contained' type='submit' disabled={!isDirty}>
              Сохранить
            </Button>
          </Grid>
        </Grid>
      </form>
    </CardContent>
  )
}
