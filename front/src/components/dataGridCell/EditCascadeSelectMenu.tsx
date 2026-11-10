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
      case 'regionDictionary':
        itemName = String(item.region_name ?? '')
        break
      case 'cityDictionary':
        itemName = String(item.city_name ?? '')
        break
      case 'districtDictionary':
        itemName = String(item.rai_name ?? '')
        break
      case 'laboratoryDictionary':
        itemName = String(item.laba_name ?? '')
        break
      case 'summitDictionary':
        itemName = String(item.mount_name ?? '')
        secondary = `${item.mount_height} м`
        break
      case 'routeDictionary':
        itemName = String(item.rout_name ?? '')
        secondary = `КС: ${item.rout_comp}`
        break
      case 'contractorDictionary':
        itemName = String(item.cont_fio ?? '')
        break
      case 'baseDictionary':
        itemName = String(item.base_name ?? '')
        break
      default:
        itemName = ''
        break
    }
    return {
      id: String(item.id ?? ''),
      name: itemName,
      parentId: String(item.rai_reg ?? item.mount_rai ?? item.rout_mount ?? ''),
      secondary,
    }
  })
}

export function EditCascadeSelectMenu({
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
}) {
  const [anchorEl, setAnchorEl] = React.useState<HTMLElement | null>(null)
  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget)
  }

  const handleClose = () => {
    setAnchorEl(null)
  }

  const open = Boolean(anchorEl)
  const { region_name, rai_reg, rai_name, mount_rai, mount_name, rout_mount, rout_name } = row
  const { data: regionData } = useFetchDictionaryByName({
    dictionaryName: 'regionDictionary',
    returnType: 'arrayType',
  })
  const { data: districtData } = useFetchDictionaryByName({
    dictionaryName: 'districtDictionary',
    returnType: 'arrayType',
  })
  const { data: summitData } = useFetchDictionaryByName({
    dictionaryName: 'summitDictionary',
    returnType: 'arrayType',
  })
  const { data: routeData } = useFetchDictionaryByName({
    dictionaryName: 'routeDictionary',
    returnType: 'arrayType',
  })

  const regionMappedData = mapDictionaryData('regionDictionary', regionData as Record<string, unknown>[])
  const districtMappedData = mapDictionaryData('districtDictionary', districtData as Record<string, unknown>[])
  const summitMappedData = mapDictionaryData(
    'summitDictionary',
    fixedDistrict
      ? (summitData as Record<string, unknown>[])?.filter((item) => fixedDistrict.includes(String(item.mount_rai)))
      : (summitData as Record<string, unknown>[]),
  )
  const routeMappedData = mapDictionaryData('routeDictionary', routeData as Record<string, unknown>[])

  const [regionAutocompleteOptions, setRegionAutocompleteOptions] = useState<MappedDictItem[]>(regionMappedData)
  const [regionAutocompleteValue, setRegionAutocompleteValue] = useState<MappedDictItem>({
    id: String(rai_reg ?? ''),
    name: String(region_name ?? ''),
    parentId: '',
    secondary: '',
  })
  const [regionInputValue, setRegionInputValue] = React.useState(String(region_name ?? ''))

  const [districtAutocompleteOptions, setDistrictAutocompleteOptions] = useState<MappedDictItem[]>(districtMappedData)
  const [districtAutocompleteValue, setDistrictAutocompleteValue] = useState<MappedDictItem>({
    id: String(mount_rai ?? ''),
    name: String(rai_name ?? ''),
    parentId: String(rai_reg ?? ''),
    secondary: '',
  })
  const [districtInputValue, setDistrictInputValue] = React.useState(String(rai_name ?? ''))

  const [summitAutocompleteOptions, setSummitAutocompleteOptions] = useState<MappedDictItem[]>(summitMappedData)
  const [summitAutocompleteValue, setSummitAutocompleteValue] = useState<MappedDictItem>({
    id: String(rout_mount ?? ''),
    name: String(mount_name ?? ''),
    parentId: String(mount_rai ?? ''),
    secondary: '',
  })
  const [summitInputValue, setSummitInputValue] = React.useState(String(mount_name ?? ''))

  const [routeAutocompleteOptions, setRouteAutocompleteOptions] = useState<MappedDictItem[]>(routeMappedData)
  const [routeAutocompleteValue, setRouteAutocompleteValue] = useState<MappedDictItem>({
    id: String(id),
    name: String(rout_name ?? ''),
    parentId: String(rout_mount ?? ''),
    secondary: '',
  })
  const [routeInputValue, setRouteInputValue] = React.useState(String(rout_name ?? ''))

  useEffect(() => {
    setRegionAutocompleteOptions(regionMappedData)
  }, [regionData])

  useEffect(() => {
    let newDistrictData = districtMappedData
    if (regionAutocompleteValue.id) {
      newDistrictData = newDistrictData.filter((item) => item.parentId === regionAutocompleteValue.id)
    }
    setDistrictAutocompleteOptions(newDistrictData)
  }, [districtData, regionAutocompleteValue.id])

  useEffect(() => {
    let newSummitData = summitMappedData
    if (districtAutocompleteValue.id) {
      newSummitData = newSummitData.filter((item) => item.parentId === districtAutocompleteValue.id)
    }
    setSummitAutocompleteOptions(newSummitData)
  }, [summitData, districtAutocompleteValue.id])

  useEffect(() => {
    let newRouteData = routeMappedData
    if (summitAutocompleteValue.id) {
      newRouteData = newRouteData.filter((item) => item.parentId === summitAutocompleteValue.id)
    }
    setRouteAutocompleteOptions(newRouteData)
  }, [routeData, summitAutocompleteValue.id])

  const handleRegionChange = (newValue: MappedDictItem | null) => {
    setRegionAutocompleteValue(newValue ?? regionAutocompleteValue)

    setDistrictAutocompleteValue({ name: '', id: '', parentId: '', secondary: '' })
    setDistrictInputValue('')

    setSummitAutocompleteValue({ name: '', id: '', parentId: '', secondary: '' })
    setSummitInputValue('')

    setRouteAutocompleteValue({ name: '', id: '', parentId: '', secondary: '' })
    setRouteInputValue('')

    setDistrictAutocompleteOptions(
      newValue
        ? districtMappedData.filter((item) => item.parentId === newValue.id)
        : districtMappedData,
    )
  }

  const handleDistrictChange = (newValue: MappedDictItem | null) => {
    setDistrictAutocompleteValue(newValue ?? districtAutocompleteValue)

    setSummitAutocompleteValue({ name: '', id: '', parentId: '', secondary: '' })
    setSummitInputValue('')

    setRouteAutocompleteValue({ name: '', id: '', parentId: '', secondary: '' })
    setRouteInputValue('')

    setSummitAutocompleteOptions(
      newValue ? summitMappedData.filter((item) => item.parentId === newValue.id) : summitMappedData,
    )
  }

  const handleSummitChange = (newValue: MappedDictItem | null) => {
    setSummitAutocompleteValue(newValue ?? summitAutocompleteValue)

    setRouteAutocompleteValue({ name: '', id: '', parentId: '', secondary: '' })
    setRouteInputValue('')
    setRouteAutocompleteOptions(
      newValue ? routeMappedData.filter((item) => item.parentId === newValue.id) : routeMappedData,
    )
  }

  const apiRef = useGridApiContext()

  const handleSubmit = () => {
    handleClose()

    apiRef.current.setEditCellValue({ id, field: 'rai_reg ', value: regionAutocompleteValue.id })
    apiRef.current.setEditCellValue({
      id,
      field: 'region_name',
      value: regionAutocompleteValue.name,
    })

    apiRef.current.setEditCellValue({ id, field: 'mount_rai', value: districtAutocompleteValue.id })
    apiRef.current.setEditCellValue({
      id,
      field: 'rai_name',
      value: districtAutocompleteValue.name,
    })
    if (finishDictionary === 'routeDictionary' || finishDictionary === 'summitDictionary') {
      apiRef.current.setEditCellValue({
        id,
        field: 'rout_mount',
        value: summitAutocompleteValue.id,
      })
      apiRef.current.setEditCellValue({
        id,
        field: 'mount_name',
        value: summitAutocompleteValue.name,
      })
    }
    if (finishDictionary === 'routeDictionary') {
      apiRef.current.setEditCellValue({ id, field: 'asc_route', value: routeAutocompleteValue.id })
      apiRef.current.setEditCellValue({
        id,
        field: 'rout_name',
        value: routeAutocompleteValue.name,
      })
    }
    if (nameField) {
      if (finishDictionary === 'districtDictionary')
        apiRef.current.setEditCellValue({
          id,
          field: nameField,
          value: districtAutocompleteValue.id,
        })
      if (finishDictionary === 'routeDictionary')
        apiRef.current.setEditCellValue({ id, field: nameField, value: routeAutocompleteValue.id })
      if (finishDictionary === 'summitDictionary')
        apiRef.current.setEditCellValue({ id, field: nameField, value: summitAutocompleteValue.id })
    }
  }

  const displayValue = row[displayField]
  let submitDisabled = !districtAutocompleteValue?.id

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

  if (finishDictionary === 'routeDictionary') submitDisabled = !routeAutocompleteValue?.id
  else if (finishDictionary === 'summitDictionary') submitDisabled = !summitAutocompleteValue?.id

  return (
    <>
      <Grid container sx={{ width: '100%' }} flexWrap={'nowrap'} className='selectWithPopup'>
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
            {!fixedDistrict && (
              <Autocomplete
                id='demo-simple-select'
                value={regionAutocompleteValue}
                inputValue={regionInputValue}
                size='small'
                renderInput={renderInput}
                options={regionAutocompleteOptions}
                getOptionLabel={(option) => option.name}
                onChange={(event, newValue) => {
                  handleRegionChange(newValue)
                }}
                onInputChange={(event, newInputValue) => {
                  setRegionInputValue(newInputValue)
                }}
                fullWidth
              />
            )}
            {!fixedDistrict && (
              <Autocomplete
                id='demo-simple-select'
                value={districtAutocompleteValue}
                inputValue={districtInputValue}
                size='small'
                renderInput={renderInput}
                options={districtAutocompleteOptions}
                getOptionLabel={(option) => option.name}
                onChange={(event, newValue) => {
                  handleDistrictChange(newValue)
                }}
                onInputChange={(event, newInputValue) => {
                  setDistrictInputValue(newInputValue)
                }}
                fullWidth
              />
            )}
            {(finishDictionary === 'routeDictionary' || finishDictionary === 'summitDictionary') && (
              <Autocomplete
                id='summitDictionary-select'
                value={summitAutocompleteValue}
                inputValue={summitInputValue}
                size='small'
                renderInput={renderInput}
                options={summitAutocompleteOptions}
                getOptionLabel={(option) => option.name}
                onChange={(event, newValue) => {
                  handleSummitChange(newValue)
                }}
                onInputChange={(event, newInputValue) => {
                  setSummitInputValue(newInputValue)
                }}
                fullWidth
                renderOption={renderOption}
              />
            )}
            {finishDictionary === 'routeDictionary' && (
              <Autocomplete
                id='routeDictionary-select'
                value={routeAutocompleteValue}
                inputValue={routeInputValue}
                size='small'
                renderInput={renderInput}
                options={routeAutocompleteOptions}
                getOptionLabel={(option) =>
                  option.secondary ? `${option.name} (${option.secondary})` : option.name
                }
                onChange={(event, newValue) => {
                  setRouteAutocompleteValue(newValue ?? routeAutocompleteValue)
                }}
                onInputChange={(event, newInputValue) => {
                  setRouteInputValue(newInputValue)
                }}
                fullWidth
                renderOption={renderOption}
              />
            )}
            <Button onClick={handleSubmit} disabled={submitDisabled} variant='contained'>
              Выбрать
            </Button>
          </Grid>
        </Box>
      </Popover>
    </>
  )
}
