import { handleAsync } from '../utils/asyncAction'
import React from 'react'
import {
  Autocomplete,
  CircularProgress,
  TextField,
  MenuItem,
  ListItemText,
  type AutocompleteRenderOptionState,
} from '@mui/material'

export interface AsyncAutocompleteOption {
  id: number | string
  [key: string]: unknown
}

interface AsynchronousAutocompleteProps {
  request: () => Promise<{ data: AsyncAutocompleteOption[] }>
  label: string
  dataNameField: string
  field: {
    onChange: (value: AsyncAutocompleteOption | null) => void
    value: AsyncAutocompleteOption | null
    name: string
  }
  errors?: Record<string, { message?: string }>
  secondarySourceArray?: string[]
  disabled?: boolean
}

export function AsynchronousAutocomplete({
  request,
  label,
  dataNameField,
  field,
  errors,
  secondarySourceArray = [],
  disabled = false,
}: AsynchronousAutocompleteProps) {
  const [open, setOpen] = React.useState(false)
  const [options, setOptions] = React.useState<AsyncAutocompleteOption[]>([])
  const [loading, setLoading] = React.useState(false)

  const { onChange, value } = field

  const [inputValue, setInputValue] = React.useState(value?.[dataNameField] as string | undefined)

  const handleOpen = handleAsync(async () => {
    setOpen(true)
    if (loading) return
    setLoading(true)
    try {
      const { data } = await request()
      setOptions(data)
    } finally {
      setLoading(false)
    }
  })

  const handleClose = () => {
    setOpen(false)
  }

  const handleChange = (newValue: AsyncAutocompleteOption | null) => {
    onChange(newValue ? { id: newValue.id, [dataNameField]: newValue[dataNameField] } : null)
  }

  const renderAutocompleteOption = (
    props: React.HTMLAttributes<HTMLLIElement>,
    option: AsyncAutocompleteOption,
    { selected }: AutocompleteRenderOptionState,
  ) => {
    const { key, ...optionProps } = props as React.HTMLAttributes<HTMLLIElement> & {
      key: React.Key
    }
    let secondary = ''
    if (secondarySourceArray.length !== 0) {
      const secondareArray = secondarySourceArray.map((secondarySourceItem) =>
        String(option[secondarySourceItem] ?? ''),
      )
      secondary = secondareArray.join(', ')
    }
    return (
      <MenuItem value={option.id} key={key} {...optionProps}>
        <ListItemText
          primary={String(option[dataNameField])}
          sx={{ width: '100%', whiteSpace: 'normal' }}
          secondary={secondary}
        />
      </MenuItem>
    )
  }

  return (
    <Autocomplete
      disabled={disabled}
      fullWidth
      open={open}
      value={value}
      inputValue={inputValue ?? ''}
      onOpen={handleOpen}
      onClose={handleClose}
      onChange={(event, newValue) => {
        handleChange(newValue)
      }}
      isOptionEqualToValue={(option, val) => option.id === val.id}
      getOptionLabel={(option) => String(option[dataNameField] ?? '')}
      options={options}
      loading={loading}
      onInputChange={(_event, newInputValue) => {
        setInputValue(newInputValue)
      }}
      renderOption={renderAutocompleteOption}
      renderInput={(params) => (
        <TextField
          {...params}
          label={label}
          error={!!errors?.[field.name]}
          helperText={errors?.[field.name]?.message}
          slotProps={{
            input: {
              ...params.InputProps,
              endAdornment: (
                <React.Fragment>
                  {loading ? <CircularProgress color='inherit' size={20} /> : null}
                  {params.InputProps.endAdornment}
                </React.Fragment>
              ),
            },
          }}
        />
      )}
    />
  )
}
