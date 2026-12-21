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
  colDef: Record<string, unknown>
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

  const nameList = row[nameListField] as string[]
  const idList = row[idListField] as string[]

  const apiRef = useGridApiContext()

  const [personName, setPersonName] = React.useState<string[]>(nameList || [])
  const [personId, setPersonId] = React.useState<string[]>(idList || [])
  const [search, setSearch] = React.useState('')

  const handleToggle = (option: DictionaryOption) => () => {
    const currentIndex = personId.indexOf(String(option.id))
    const newId = [...personId]
    const newName = [...personName]

    if (currentIndex === -1) {
      newId.push(String(option.id))
      newName.push(String(option[labelField] ?? ''))
    } else {
      newId.splice(currentIndex, 1)
      newName.splice(currentIndex, 1)
    }

    setPersonId(newId)
    setPersonName(newName)
  }

  const isSelected = (option: DictionaryOption) => personId?.includes(String(option.id))

  const groupedData = useMemo(() => {
    const data = dictionaryData
    if (!data) return []

    const groups: Record<string, DictionaryOption[]> = {}
    const query = search.trim().toLocaleLowerCase()
    for (const item of data) {
      if (
        query &&
        !String(item[labelField] ?? '')
          .toLocaleLowerCase()
          .includes(query)
      )
        continue
      const group = String(item[groupByField] ?? '')
      if (!groups[group]) {
        groups[group] = []
      }
      groups[group].push(item)
    }
    return Object.entries(groups).map(([key, values]) => ({ key, values }))
  }, [dictionaryData, groupByField, labelField, search])

  const handleWriteToRow = () => {
    Promise.resolve(
      apiRef.current.setEditCellValue({
        id,
        field: displayNameField,
        value: personName?.join(', '),
      }),
    ).catch(notifyRequestError)
    Promise.resolve(
      apiRef.current.setEditCellValue({ id, field: nameListField, value: personName }),
    ).catch(notifyRequestError)
    Promise.resolve(
      apiRef.current.setEditCellValue({ id, field: idListField, value: personId }),
    ).catch(notifyRequestError)
    setAnchorEl(null)
  }

  const [anchorEl, setAnchorEl] = React.useState<HTMLElement | null>(null)
  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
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
                      <Checkbox checked={isSelected(option)} size='small' sx={{ p: 0.5 }} />
                      <ListItemText
                        primary={String(option[labelField] ?? '')}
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
