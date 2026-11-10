import React, { useEffect } from 'react'
import FormControl from '@mui/material/FormControl'
import { useFetchDictionaryByName } from '../../queries/dictionary'
import { useGridApiContext, type GridRowId } from '@mui/x-data-grid'
import ListItemText from '@mui/material/ListItemText'
import Checkbox from '@mui/material/Checkbox'
import Autocomplete from '@mui/material/Autocomplete'
import TextField from '@mui/material/TextField'
import Popper from '@mui/material/Popper'
import { styled } from '@mui/material/styles'
import './MultivalueAutocompleteWithGroup.css'
import IconButton from '@mui/material/IconButton'
import CreateIcon from '@mui/icons-material/KeyboardArrowDown'
import Button from '@mui/material/Button'
import Grid from '@mui/material/Grid'
import Popover from '@mui/material/Popover'
import { Box } from '@mui/material'

const StyledPopper = styled(Popper)({
  minWidth: 300,
})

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
  hasFocus,
  colDef,
}: MultiValueSelecWithGroupingtEditInputCellProps) {
  const { data: dictionaryData } = useFetchDictionaryByName({
    dictionaryName,
    returnType: 'arrayType',
  })

  const nameList = row[nameListField] as string[]
  const idList = row[idListField] as string[]

  const apiRef = useGridApiContext()

  const [personName, setPersonName] = React.useState<string[]>(nameList)
  const [personId, setPersonId] = React.useState<string[]>(idList)

  const [autocompleteValue, setAutocompleteValue] = React.useState<DictionaryOption[]>([])

  useEffect(() => {
    const newValue = (dictionaryData as DictionaryOption[])?.filter((item) => personId?.includes(String(item.id))) || []
    setAutocompleteValue(newValue)
  }, [dictionaryData, personId])

  const handleChange = (event: unknown, newValue: DictionaryOption[]) => {
    const newName = newValue.map((item) => String(item[labelField] ?? ''))
    const newId = newValue.map((item) => String(item.id))
    setPersonName(newName)
    setPersonId(newId)
  }
  const handleWriteToRow = () => {
    apiRef.current.setEditCellValue({ id, field: displayNameField, value: personName?.join(', ') })
    apiRef.current.setEditCellValue({ id, field: nameListField, value: personName })
    apiRef.current.setEditCellValue({ id, field: idListField, value: personId })
    setAnchorEl(null)
  }

  const [anchorEl, setAnchorEl] = React.useState<HTMLElement | null>(null)
  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget)
  }

  const handleClose = () => {
    setAnchorEl(null)
  }
  const open = Boolean(anchorEl)

  return (
    <>
      <Grid container sx={{ width: '100%' }} flexWrap={'nowrap'} className='selectWithPopup'>
        <Grid flexGrow={2} sx={{ pl: 2, overflow: 'hidden' }}>
          {nameList?.join(',')}
        </Grid>
        <Grid flexShrink={0}>
          <IconButton onClick={handleClick}>
            <CreateIcon />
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
            <FormControl fullWidth variant='standard' sx={{ padding: '0 10px' }}>
              {dictionaryData && (
                <Autocomplete
                  multiple
                  options={dictionaryData as DictionaryOption[]}
                  value={autocompleteValue}
                  renderInput={(params) => (
                    <TextField {...params} sx={{ fontSize: 14 }} value={personName?.join(', ')} />
                  )}
                  getOptionLabel={(option) => String(option[labelField] ?? '')}
                  onChange={handleChange}
                  groupBy={(option) => String(option[groupByField] ?? '')}
                  size='small'
                  fullWidth
                  disableCloseOnSelect
                  renderOption={(props, option, { selected }) => {
                    const { key, ...optionProps } = props
                    return (
                      <li key={key} {...optionProps}>
                        <Checkbox checked={selected} sx={{ p: 0.5 }} />
                        <ListItemText
                          primary={String(option[labelField] ?? '')}
                          sx={{ width: '100%', whiteSpace: 'normal' }}
                        />
                      </li>
                    )
                  }}
                  slots={{
                    popper: StyledPopper,
                  }}
                />
              )}
            </FormControl>
            <Button
              onClick={handleWriteToRow}
              variant='contained'
            >
              Выбрать
            </Button>
          </Grid>
        </Box>
      </Popover>
    </>
  )
}
