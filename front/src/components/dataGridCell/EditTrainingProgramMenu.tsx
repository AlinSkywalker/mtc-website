import React, { useEffect, useState } from 'react'
import Grid from '@mui/material/Grid'
import TextField from '@mui/material/TextField'
import Autocomplete, { type AutocompleteRenderInputParams } from '@mui/material/Autocomplete'
import { useFetchTrainingProgram } from '../../queries/dictionary'
import { useGridApiContext, type GridRowId } from '@mui/x-data-grid'
import Popover from '@mui/material/Popover'
import IconButton from '@mui/material/IconButton'
import CreateIcon from '@mui/icons-material/KeyboardArrowDown'
import Button from '@mui/material/Button'
import { Box } from '@mui/material'

interface TrainingProgramOption {
  id: number | string
  prog_tem?: string
  prog_razd?: string
  [key: string]: unknown
}

export function EditTrainingProgramMenu({
  id,
  row,
  displayField,
  nameField,
}: {
  id: GridRowId
  row: {
    progp?: number | string
    prog_tem?: string
    prog_razd?: string
    [key: string]: unknown
  }
  displayField: string
  nameField?: string
}) {
  const [anchorEl, setAnchorEl] = React.useState<HTMLElement | null>(null)
  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget)
  }

  const handleClose = () => {
    setAnchorEl(null)
  }

  const open = Boolean(anchorEl)

  const { progp, prog_tem, prog_razd } = row
  const { data } = useFetchTrainingProgram()
  const resp = data as { data?: TrainingProgramOption[]; razdelList?: string[] } | undefined
  const programData = resp?.data
  const razdelList = resp?.razdelList

  const [razdelAutocompleteOptions, setRazdelAutocompleteOptions] = useState<string[]>(razdelList ?? [])
  const [razdelAutocompleteValue, setRazdelAutocompleteValue] = useState<string>(prog_razd ?? '')
  const [razdelInputValue, setRazdelInputValue] = React.useState<string>(prog_razd ?? '')

  const [programDataAutocompleteOptions, setProgramDataAutocompleteOptions] = useState<TrainingProgramOption[]>(programData ?? [])
  const [programDataAutocompleteValue, setProgramDataAutocompleteValue] = useState<TrainingProgramOption>({
    id: progp ?? '',
    prog_tem: prog_tem ?? '',
  })
  const [programDataInputValue, setProgramDataInputValue] = React.useState<string>(String(progp ?? ''))

  useEffect(() => {
    setRazdelAutocompleteOptions(razdelList ?? [])
  }, [razdelList])

  useEffect(() => {
    setProgramDataAutocompleteOptions(programData ?? [])
  }, [programData])

  const handleRazdelChange = (newValue: string | null) => {
    setRazdelAutocompleteValue(newValue ?? prog_razd ?? '')
    setProgramDataAutocompleteValue({ id: '', prog_tem: '' })
    setProgramDataInputValue('')
    setProgramDataAutocompleteOptions(
      newValue ? (programData ?? []).filter((item) => String(item.prog_razd) === newValue) : (programData ?? []),
    )
  }

  const apiRef = useGridApiContext()

  const handleSubmit = () => {
    handleClose()
    apiRef.current.setEditCellValue({
      id,
      field: nameField ?? '',
      value: programDataAutocompleteValue.id,
    })
    apiRef.current.setEditCellValue({
      id,
      field: displayField,
      value: programDataAutocompleteValue.prog_tem,
    })
  }

  const displayValue = row[displayField]
  const submitDisabled = !programDataAutocompleteValue?.id

  if (!data) return null

  const renderInput = (params: AutocompleteRenderInputParams) => <TextField {...params} sx={{ height: 36, fontSize: 14 }} />

  return (
    <>
      <Grid container sx={{ width: '100%' }} flexWrap={'nowrap'}>
        <Grid flexGrow={2} sx={{ pl: 2, overflow: 'hidden' }}>
          {String(displayValue)}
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
            <Autocomplete
              id='section'
              value={razdelAutocompleteValue}
              inputValue={razdelInputValue}
              size='small'
              renderInput={renderInput}
              options={razdelAutocompleteOptions}
              getOptionLabel={(option) => option}
              onChange={(event, newValue) => {
                handleRazdelChange(newValue)
              }}
              onInputChange={(event, newInputValue) => {
                setRazdelInputValue(newInputValue)
              }}
              fullWidth
            />

            <Autocomplete
              id='topic-select'
              value={programDataAutocompleteValue}
              inputValue={programDataInputValue}
              size='small'
              renderInput={renderInput}
              options={programDataAutocompleteOptions}
              getOptionLabel={(option) => option.prog_tem ?? ''}
              onChange={(event, newValue) => {
                setProgramDataAutocompleteValue(newValue ?? programDataAutocompleteValue)
              }}
              onInputChange={(event, newInputValue) => {
                setProgramDataInputValue(newInputValue)
              }}
              fullWidth
            />
            <Button onClick={handleSubmit} disabled={submitDisabled} variant='contained'>
              Выбрать
            </Button>
          </Grid>
        </Box>
      </Popover>
    </>
  )
}
