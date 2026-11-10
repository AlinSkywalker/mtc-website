import React, { useEffect, useState } from 'react'
import Grid from '@mui/material/Grid'
import TextField from '@mui/material/TextField'
import Autocomplete, { type AutocompleteRenderInputParams } from '@mui/material/Autocomplete'
import { useFetchDictionaryByName } from '../../queries/dictionary'
import { useGridApiContext, type GridRowId } from '@mui/x-data-grid'
import Popover from '@mui/material/Popover'
import IconButton from '@mui/material/IconButton'
import CreateIcon from '@mui/icons-material/KeyboardArrowDown'
import Button from '@mui/material/Button'
import { Box } from '@mui/material'
import MenuItem from '@mui/material/MenuItem'
import ListItemText from '@mui/material/ListItemText'

interface MappedDictItem {
  id: string | number
  name: string
  parentId: string
  secondary: string
}

function mapDictionaryData(dictionaryName: string, dictionaryData: Record<string, unknown>[] = []): MappedDictItem[] {
  return dictionaryData.map((item) => {
    let itemName = ''
    let secondary = ''
    switch (dictionaryName) {
      case 'countryDictionary':
        itemName = String(item.city_name ?? '')
        break
      case 'okrugDictionary':
        itemName = String(item.city_name ?? '')
        break
      case 'subektDictionary':
        itemName = String(item.city_name ?? '')
        break
      case 'cityDictionary':
        itemName = String(item.city_name ?? '')
        break
      default:
        itemName = ''
        break
    }
    return {
      id: String(item.id ?? ''),
      name: itemName,
      parentId: String(item.okr_count ?? item.sub_okr ?? item.city_sub ?? ''),
      secondary,
    }
  })
}

export const EditMemberСitySelectMenu = ({
  id,
  row,
  finishDictionary,
  displayField,
  fixedDistrict,
  nameField,
}: {
  id: GridRowId
  row: Record<string, unknown>
  finishDictionary?: string
  displayField: string
  fixedDistrict?: string[]
  nameField?: string
}) => {
  const [anchorEl, setAnchorEl] = React.useState<HTMLElement | null>(null)
  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget)
  }

  const handleClose = () => {
    setAnchorEl(null)
  }

  const open = Boolean(anchorEl)

  const { rai_reg, rai_name, mount_rai, mount_name, rout_mount, rout_name } = row

  const { data: countryData } = useFetchDictionaryByName({
    dictionaryName: 'countryDictionary',
    returnType: 'arrayType',
  })
  const { data: okrugData } = useFetchDictionaryByName({
    dictionaryName: 'okrugDictionary',
    returnType: 'arrayType',
  })
  const { data: subektData } = useFetchDictionaryByName({
    dictionaryName: 'subektDictionary',
    returnType: 'arrayType',
  })
  const { data: cityData } = useFetchDictionaryByName({
    dictionaryName: 'cityDictionary',
    returnType: 'arrayType',
  })

  const countryMappedData = mapDictionaryData('countryDictionary', countryData as Record<string, unknown>[])
  const okrugMappedData = mapDictionaryData('okrugDictionary', okrugData as Record<string, unknown>[])
  const subektMappedData = mapDictionaryData('subektDictionary', subektData as Record<string, unknown>[])
  const cityMappedData = mapDictionaryData('cityDictionary', cityData as Record<string, unknown>[])

  const [countryAutocompleteOptions, setCountryAutocompleteOptions] = useState<MappedDictItem[]>(countryMappedData)
  const [countryAutocompleteValue, setCountryAutocompleteValue] = useState<MappedDictItem>({
    id: String(rai_reg ?? ''),
    name: String(row.country_name ?? ''),
    parentId: '',
    secondary: '',
  })
  const [countryInputValue, setCountryInputValue] = React.useState(String(row.country_name ?? ''))

  const [okrugAutocompleteOptions, setOkrugAutocompleteOptions] = useState<MappedDictItem[]>(okrugMappedData)
  const [okrugAutocompleteValue, setOkrugAutocompleteValue] = useState<MappedDictItem>({
    id: String(mount_rai ?? ''),
    name: String(rai_name ?? ''),
    parentId: String(rai_reg ?? ''),
    secondary: '',
  })
  const [okrugInputValue, setOkrugInputValue] = React.useState(String(row.okrug_name ?? ''))

  const [subektAutocompleteOptions, setSubektAutocompleteOptions] = useState<MappedDictItem[]>(subektMappedData)
  const [subektAutocompleteValue, setSubektAutocompleteValue] = useState<MappedDictItem>({
    id: String(rout_mount ?? ''),
    name: String(mount_name ?? ''),
    parentId: String(mount_rai ?? ''),
    secondary: '',
  })
  const [subektInputValue, setSubektInputValue] = React.useState(String(row.subekt_name ?? ''))

  const [cityAutocompleteOptions, setCityAutocompleteOptions] = useState<MappedDictItem[]>(cityMappedData)
  const [cityAutocompleteValue, setCityAutocompleteValue] = useState<MappedDictItem>({
    id: String(id),
    name: String(rout_name ?? ''),
    parentId: String(rout_mount ?? ''),
    secondary: '',
  })
  const [cityInputValue, setCityInputValue] = React.useState(String(row.city_name ?? ''))

  useEffect(() => {
    setCountryAutocompleteOptions(countryMappedData)
  }, [countryData])

  useEffect(() => {
    let newData = okrugMappedData
    if (rai_reg) {
      newData = newData.filter((item) => item.parentId === String(rai_reg))
    }
    setOkrugAutocompleteOptions(newData)
  }, [okrugData])

  useEffect(() => {
    let newData = subektMappedData
    if (mount_rai) {
      newData = newData.filter((item) => item.parentId === String(mount_rai))
    }
    setSubektAutocompleteOptions(newData)
  }, [subektData])

  useEffect(() => {
    let newData = cityMappedData
    if (rout_mount) {
      newData = newData.filter((item) => item.parentId === String(rout_mount))
    }
    setCityAutocompleteOptions(newData)
  }, [cityData])

  const handleCountryChange = (newValue: MappedDictItem | null) => {
    setCountryAutocompleteValue(newValue ?? countryAutocompleteValue)

    setOkrugAutocompleteValue({ name: '', id: '', parentId: '', secondary: '' })
    setOkrugInputValue('')

    setSubektAutocompleteValue({ name: '', id: '', parentId: '', secondary: '' })
    setSubektInputValue('')

    setCityAutocompleteValue({ name: '', id: '', parentId: '', secondary: '' })
    setCityInputValue('')

    setOkrugAutocompleteOptions(
      newValue ? okrugMappedData.filter((item) => item.parentId === newValue.id) : okrugMappedData,
    )
  }

  const handleDistrictChange = (newValue: MappedDictItem | null) => {
    setOkrugAutocompleteValue(newValue ?? okrugAutocompleteValue)

    setSubektAutocompleteValue({ name: '', id: '', parentId: '', secondary: '' })
    setSubektInputValue('')

    setCityAutocompleteValue({ name: '', id: '', parentId: '', secondary: '' })
    setCityInputValue('')

    setSubektAutocompleteOptions(
      newValue ? subektMappedData.filter((item) => item.parentId === newValue.id) : subektMappedData,
    )
  }

  const handleSubektChange = (newValue: MappedDictItem | null) => {
    setSubektAutocompleteValue(newValue ?? subektAutocompleteValue)

    setCityAutocompleteValue({ name: '', id: '', parentId: '', secondary: '' })
    setCityInputValue('')

    setCityAutocompleteOptions(
      newValue ? cityMappedData.filter((item) => item.parentId === newValue.id) : cityMappedData,
    )
  }

  const apiRef = useGridApiContext()

  const handleSubmit = () => {
    handleClose()

    apiRef.current.setEditCellValue({ id, field: 'rai_reg ', value: countryAutocompleteValue.id })
    apiRef.current.setEditCellValue({
      id,
      field: 'region_name',
      value: countryAutocompleteValue.name,
    })

    apiRef.current.setEditCellValue({ id, field: 'mount_rai', value: okrugAutocompleteValue.id })
    apiRef.current.setEditCellValue({
      id,
      field: 'rai_name',
      value: okrugAutocompleteValue.name,
    })
    if (finishDictionary === 'routeDictionary' || finishDictionary === 'summitDictionary') {
      apiRef.current.setEditCellValue({
        id,
        field: 'rout_mount',
        value: subektAutocompleteValue.id,
      })
      apiRef.current.setEditCellValue({
        id,
        field: 'mount_name',
        value: subektAutocompleteValue.name,
      })
    }
    if (finishDictionary === 'routeDictionary') {
      apiRef.current.setEditCellValue({ id, field: 'asc_route', value: cityAutocompleteValue.id })
      apiRef.current.setEditCellValue({
        id,
        field: 'rout_name',
        value: cityAutocompleteValue.name,
      })
    }
    if (nameField) {
      if (finishDictionary === 'districtDictionary')
        apiRef.current.setEditCellValue({
          id,
          field: nameField,
          value: okrugAutocompleteValue.id,
        })
      if (finishDictionary === 'routeDictionary')
        apiRef.current.setEditCellValue({ id, field: nameField, value: cityAutocompleteValue.id })
      if (finishDictionary === 'summitDictionary')
        apiRef.current.setEditCellValue({ id, field: nameField, value: subektAutocompleteValue.id })
    }
  }

  const displayValue = row[displayField]
  let submitDisabled = !cityAutocompleteValue?.id

  const renderOption = (props: React.HTMLAttributes<HTMLLIElement>, option: MappedDictItem, { selected }: { selected: boolean }) => {
    const { key, ...optionProps } = props as React.HTMLAttributes<HTMLLIElement> & { key: React.Key }
    return (
      <MenuItem value={option.id} key={key} {...optionProps}>
        <ListItemText
          primary={option.name}
          sx={{ width: '100%', whiteSpace: 'normal' }}
          secondary={option.secondary}
        />
      </MenuItem>
    )
  }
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
              id='demo-simple-select'
              value={countryAutocompleteValue}
              inputValue={countryInputValue}
              size='small'
              renderInput={renderInput}
              options={countryAutocompleteOptions}
              getOptionLabel={(option) => option.name}
              onChange={(event, newValue) => {
                handleCountryChange(newValue)
              }}
              onInputChange={(event, newInputValue) => {
                setCountryInputValue(newInputValue)
              }}
              fullWidth
            />

            <Autocomplete
              id='demo-simple-select'
              value={okrugAutocompleteValue}
              inputValue={okrugInputValue}
              size='small'
              renderInput={renderInput}
              options={okrugAutocompleteOptions}
              getOptionLabel={(option) => option.name}
              onChange={(event, newValue) => {
                handleDistrictChange(newValue)
              }}
              onInputChange={(event, newInputValue) => {
                setOkrugInputValue(newInputValue)
              }}
              fullWidth
            />

            <Autocomplete
              id='summitDictionary-select'
              value={subektAutocompleteValue}
              inputValue={subektInputValue}
              size='small'
              renderInput={renderInput}
              options={subektAutocompleteOptions}
              getOptionLabel={(option) => option.name}
              onChange={(event, newValue) => {
                handleSubektChange(newValue)
              }}
              onInputChange={(event, newInputValue) => {
                setSubektInputValue(newInputValue)
              }}
              fullWidth
              renderOption={renderOption}
            />

            <Autocomplete
              id='routeDictionary-select'
              value={cityAutocompleteValue}
              inputValue={cityInputValue}
              size='small'
              renderInput={renderInput}
              options={cityAutocompleteOptions}
              getOptionLabel={(option) => option.name}
              onChange={(event, newValue) => {
                setCityAutocompleteValue(newValue ?? cityAutocompleteValue)
              }}
              onInputChange={(event, newInputValue) => {
                setCityInputValue(newInputValue)
              }}
              fullWidth
              renderOption={renderOption}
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
