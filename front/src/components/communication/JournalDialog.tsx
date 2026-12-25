import { useState } from 'react'
import {
  Alert,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  MenuItem,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material'
import { useMutation, useQueryClient, type QueryKey } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { format, parseISO } from 'date-fns'
import { useIsMobile } from '../../hooks/useIsMobile'
import apiClient from '../../api/api'
import type { Editor, Input } from './journal'

export function JournalDialog({
  editor,
  date,
  url,
  queryKey,
  onClose,
}: {
  editor: Editor
  date: string
  url: string
  queryKey: QueryKey
  onClose: () => void
}) {
  const { department, entry } = editor
  const mobile = useIsMobile()
  const client = useQueryClient()
  const [time, setTime] = useState(editor.time ?? '')
  const [plan, setPlan] = useState(entry?.plan ?? department?.plans[0].id)
  const [remove, setRemove] = useState(!department && !!time)
  const [missed, setMissed] = useState(!!entry?.no_contact || entry?.direction === 'Пропуск')
  const [location, setLocation] = useState(
    entry?.location_type || (entry?.direction === 'Бивуак' ? 'Бивуак' : ''),
  )
  const [place, setPlace] = useState(
    entry?.location_type === 'Бивуак' || entry?.direction === 'Бивуак'
      ? (entry.place_fact ?? '')
      : '',
  )
  const [section, setSection] = useState(
    entry?.route_section
      ? 'R' + entry.route_section
      : entry?.location_type === 'Участок'
        ? (entry.place_fact ?? '')
        : '',
  )
  const [direction, setDirection] = useState<string | null>(
    entry?.direction === 'Подъем' || entry?.direction === 'Спуск' ? entry.direction : null,
  )
  const [comment, setComment] = useState(entry?.comment ?? '')
  const { mutate, isPending, error } = useMutation({
    mutationFn: async () => {
      if (!department) {
        if (remove) await apiClient.delete(url + '/times/' + time)
        else await apiClient.post(url + '/addPlanJournalTime', { time })
      } else if (remove && entry) {
        await apiClient.delete(url + '/entries/' + entry.id, {
          params: { time, revision: entry.revision },
        })
      } else if (plan) {
        const body: Input = {
          time,
          plan,
          id: entry?.id,
          revision: entry?.revision,
          no_contact: missed,
          comment,
          location_type: missed ? null : location,
          place_fact: missed
            ? null
            : location === 'Бивуак'
              ? place
              : location === 'Участок'
                ? section
                : null,
          direction: missed ? null : direction,
        }
        await apiClient.put(url + '/entries', body)
      }
    },
    onSuccess: onClose,
    onSettled: () => client.invalidateQueries({ queryKey }),
  })
  const invalid =
    department &&
    !missed &&
    (!location ||
      (location === 'Бивуак' && !place.trim()) ||
      (location === 'Участок' && !section.trim()) ||
      (['Подход', 'Участок'].includes(location) && !direction))
  const title = remove
    ? department
      ? 'Удалить запись?'
      : 'Удалить время связи?'
    : department
      ? 'Выход на связь'
      : 'Добавить время связи'
  return (
    <Dialog
      open
      fullWidth
      maxWidth='sm'
      fullScreen={mobile && !!department}
      onClose={isPending ? undefined : onClose}
    >
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          <Typography>
            {department && <strong>{department.name} · </strong>}
            {[format(parseISO(date), 'dd.MM.yyyy'), editor.time].filter(Boolean).join(' · ')}
          </Typography>
          {!remove &&
            (!department ? (
              <TextField
                label='Время связи'
                type='time'
                required
                value={time}
                onChange={(e) => setTime(e.target.value)}
                slotProps={{ inputLabel: { shrink: true } }}
              />
            ) : (
              <>
                {department.plans.length > 1 ? (
                  <TextField
                    select
                    label='План'
                    sx={{ '& .MuiSelect-select': { fontWeight: 600 } }}
                    value={plan}
                    onChange={(e) => setPlan(Number(e.target.value))}
                  >
                    {department.plans.map((item) => (
                      <MenuItem key={item.id} value={item.id}>
                        {item.label}
                      </MenuItem>
                    ))}
                  </TextField>
                ) : (
                  <Typography fontWeight={600}>{department.plans[0].label}</Typography>
                )}
                <FormControlLabel
                  control={
                    <Checkbox checked={missed} onChange={(e) => setMissed(e.target.checked)} />
                  }
                  label='Не вышел на связь'
                />
                {!missed && (
                  <>
                    {entry && !entry.location_type && (entry.place_fact || entry.place_plan) && (
                      <Typography>{entry.place_fact || entry.place_plan}</Typography>
                    )}
                    <Typography>Где находится</Typography>
                    <ToggleButtonGroup
                      exclusive
                      color='primary'
                      value={location}
                      onChange={(_, value: string | null) => setLocation(value ?? '')}
                      sx={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr',
                        gap: 1,
                        '& .MuiToggleButton-root': {
                          border: '1px solid',
                          borderColor: 'divider',
                          borderRadius: 1,
                        },
                      }}
                    >
                      {['Лагерь', 'Бивуак', 'Участок', 'Подход'].map((item) => (
                        <ToggleButton key={item} value={item}>
                          {item}
                        </ToggleButton>
                      ))}
                    </ToggleButtonGroup>
                    {location === 'Бивуак' && (
                      <TextField
                        required
                        label='Где расположен бивуак'
                        value={place}
                        onChange={(e) => setPlace(e.target.value)}
                        slotProps={{ htmlInput: { maxLength: 250 } }}
                      />
                    )}
                    {location === 'Участок' && (
                      <TextField
                        required
                        label='Участок маршрута'
                        value={section}
                        onChange={(e) => setSection(e.target.value)}
                        slotProps={{ htmlInput: { maxLength: 250 } }}
                      />
                    )}
                    <Typography>
                      Направление движения {['Подход', 'Участок'].includes(location) ? '*' : ''}
                    </Typography>
                    <ToggleButtonGroup
                      fullWidth
                      exclusive
                      color='primary'
                      value={direction}
                      onChange={(_, value: string | null) => setDirection(value)}
                    >
                      <ToggleButton value='Подъем'>↑ Вверх</ToggleButton>
                      <ToggleButton value='Спуск'>↓ Вниз</ToggleButton>
                    </ToggleButtonGroup>
                  </>
                )}
                <TextField
                  multiline
                  minRows={2}
                  label='Комментарий'
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  slotProps={{ htmlInput: { maxLength: 4000 } }}
                />
              </>
            ))}
          {error && (
            <Alert severity='error'>
              {(isAxiosError<{ message?: string }>(error) && error.response?.data?.message) ||
                'Не удалось сохранить изменения'}
            </Alert>
          )}
        </Stack>
      </DialogContent>
      <DialogActions>
        {entry && !remove && (
          <Button
            color='error'
            disabled={isPending}
            sx={{ mr: 'auto' }}
            onClick={() => setRemove(true)}
          >
            Удалить
          </Button>
        )}
        <Button
          disabled={isPending}
          onClick={() => (remove && entry ? setRemove(false) : onClose())}
        >
          Отмена
        </Button>
        <Button
          variant='contained'
          color={remove ? 'error' : 'primary'}
          disabled={isPending || !time || (!remove && !!invalid)}
          onClick={() => mutate()}
        >
          {remove ? 'Удалить' : department ? 'Сохранить' : 'Добавить'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
