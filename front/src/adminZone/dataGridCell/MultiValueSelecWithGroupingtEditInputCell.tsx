import { notifyRequestError } from '../../utils/asyncAction'
import React, { useMemo } from 'react'
import { useFetchDictionaryByName } from '../../queries/dictionary'
import { useGridApiContext, type GridRowId } from '@mui/x-data-grid'
import ListItemText from '@mui/material/ListItemText'
import Checkbox from '@mui/material/Checkbox'
import IconButton from '@mui/material/IconButton'
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown'
import Button from '@mui/material/Button'
import Grid from '@mui/material/Grid'
import Popover from '@mui/material/Popover'
import TextField from '@mui/material/TextField'
import { Box } from '@mui/material'

export interface DictionaryOption {
  id: number | string
  [key: string]: unknown
}

function fieldText(value: unknown) {
  return typeof value === 'string' || typeof value === 'number' ? String(value) : ''
}

interface MultiValueSelecWithGroupingtEditInputCellProps {
  id: GridRowId
  dictionaryName: string
  nameListField: string
  idListField: string
  row: Record<string, unknown>
  displayNameField: string
  groupByField: string
  labelField: string
  hasFocus: boolean
}

export function MultiValueSelecWithGroupingtEditInputCell({
  id,
  dictionaryName,
  nameListField,
  idListField,
  row,
  displayNameField,
  groupByField,
  labelField,
}: MultiValueSelecWithGroupingtEditInputCellProps) {
  const { data: dictionaryData } = useFetchDictionaryByName({
    dictionaryName,
    returnType: 'arrayType',
  })

  const nameList = (row[nameListField] ?? []) as string[]
  const idList = (row[idListField] ?? []) as (number | string)[]

  const apiRef = useGridApiContext()

  const [selected, setSelected] = React.useState(() => new Map<number, string>())
  const [search, setSearch] = React.useState('')

  const handleToggle = (option: DictionaryOption) => () => {
    const optionId = Number(option.id)
    setSelected((previous) => {
      const next = new Map(previous)
      if (next.has(optionId)) next.delete(optionId)
      else next.set(optionId, fieldText(option[labelField]))
      return next
    })
  }

  const groupedData = useMemo(() => {
    const data = dictionaryData
    if (!data) return []

    const chosen: DictionaryOption[] = []
    const groups = new Map<string, DictionaryOption[]>()
    const query = search.trim().toLocaleLowerCase()
    for (const item of data) {
      if (query && !fieldText(item[labelField]).toLocaleLowerCase().includes(query)) continue
      if (selected.has(Number(item.id))) {
        chosen.push(item)
        continue
      }
      const group = fieldText(item[groupByField])
      const options = groups.get(group)
      if (options) options.push(item)
      else groups.set(group, [item])
    }
    const sections = Array.from(groups, ([key, values]) => ({ key, values }))
    if (chosen.length) sections.unshift({ key: 'Выбранные районы', values: chosen })
    return sections
  }, [dictionaryData, groupByField, labelField, search, selected])

  const handleWriteToRow = () => {
    const names = Array.from(selected.values())
    const ids = Array.from(selected.keys())
    Promise.resolve(
      apiRef.current.setEditCellValue({
        id,
        field: displayNameField,
        value: names.join(', '),
      }),
    ).catch(notifyRequestError)
    Promise.resolve(
      apiRef.current.setEditCellValue({ id, field: nameListField, value: names }),
    ).catch(notifyRequestError)
    Promise.resolve(apiRef.current.setEditCellValue({ id, field: idListField, value: ids })).catch(
      notifyRequestError,
    )
    setAnchorEl(null)
  }

  const [anchorEl, setAnchorEl] = React.useState<HTMLElement | null>(null)
  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setSelected(new Map(idList.map((value, index) => [Number(value), nameList[index] ?? ''])))
    setSearch('')
    setAnchorEl(event.currentTarget)
  }

  const handleClose = () => {
    setAnchorEl(null)
  }
  const open = Boolean(anchorEl)

  return (
    <>
      <Grid
        container
        sx={{ width: '100%', p: '0px 8px' }}
        flexWrap={'nowrap'}
        className='selectWithPopup'
      >
        <Grid flexGrow={2} sx={{ overflow: 'hidden' }}>
          {nameList?.join(',')}
        </Grid>
        <Grid flexShrink={0}>
          <IconButton onClick={handleClick} size='small' sx={{ padding: '2px' }}>
            <ArrowDropDownIcon />
          </IconButton>
        </Grid>
      </Grid>
      <Popover
        id={'summit-select'}
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'left',
        }}
      >
        <Box sx={{ width: 300, p: 2 }}>
          <Grid container flexDirection={'column'} spacing={2}>
            <TextField
              label='Поиск'
              size='small'
              fullWidth
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              onKeyDown={(event) => event.stopPropagation()}
            />
            <Box sx={{ maxHeight: 250, overflow: 'auto' }}>
              {groupedData.length === 0 && (
                <Box sx={{ color: 'text.secondary' }}>Ничего не найдено</Box>
              )}
              {groupedData.map((group) => (
                <Box key={group.key} sx={{ mb: 1 }}>
                  <Box sx={{ fontWeight: 'bold', fontSize: 13, mb: 0.5 }}>{group.key}</Box>
                  {group.values.map((option) => (
                    <Box
                      key={option.id}
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        px: 1,
                        py: 0.5,
                        cursor: 'pointer',
                        '&:hover': { bgcolor: 'action.hover' },
                      }}
                      onClick={handleToggle(option)}
                    >
                      <Checkbox
                        checked={selected.has(Number(option.id))}
                        size='small'
                        sx={{ p: 0.5 }}
                      />
                      <ListItemText
                        primary={fieldText(option[labelField])}
                        sx={{ width: '100%', whiteSpace: 'normal' }}
                      />
                    </Box>
                  ))}
                </Box>
              ))}
            </Box>
            <Button onClick={handleWriteToRow} variant='contained'>
              Выбрать
            </Button>
          </Grid>
        </Box>
      </Popover>
    </>
  )
}
