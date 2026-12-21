import { notifyRequestError } from '../../utils/asyncAction'
import React, { useState } from 'react'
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
import { DistrictItem, RegionItem, RouteItem, SummitItem } from '../../types/api'

interface MappedDictItem {
  id: string | number
  name: string
  parentId: string
  secondary: string
}

function mapDictionaryData(dictionaryName: string, dictionaryData: any[] = []): MappedDictItem[] {
  return dictionaryData.map((item) => {
    let itemName = ''
    let parentId = ''
    let secondary = ''
    switch (dictionaryName) {
      case 'regionDictionary':
        itemName = String(item.region_name ?? '')
        break
      case 'districtDictionary':
        parentId = String(item.rai_reg ?? '')
        itemName = String(item.rai_name ?? '')
        break
      case 'summitDictionary':
        parentId = String(item.mount_rai ?? '')
        itemName = String(item.mount_name ?? '')
        secondary = `${item.mount_height} м`
        break
      case 'routeDictionary':
        parentId = String(item.rout_mount ?? '')
        itemName = String(item.rout_name ?? '')
        secondary = [item.rout_comp, item.rout_sup].filter(Boolean).join(', ')
        break
      case 'contractorDictionary':
        itemName = String(item.cont_fio ?? '')
        break
      default:
        itemName = ''
        break
    }
    return {
      id: String(item.id ?? ''),
      name: itemName,
      parentId,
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
  fixedDistrict?: number[]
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
  const { data: regionData } = useFetchDictionaryByName<RegionItem>({
    dictionaryName: 'regionDictionary',
    returnType: 'arrayType',
  })
  const { data: districtData } = useFetchDictionaryByName<DistrictItem>({
    dictionaryName: 'districtDictionary',
    returnType: 'arrayType',
  })
  const { data: summitData } = useFetchDictionaryByName<SummitItem>({
    dictionaryName: 'summitDictionary',
    returnType: 'arrayType',
  })
  const { data: routeData } = useFetchDictionaryByName<RouteItem>({
    dictionaryName: 'routeDictionary',
    returnType: 'arrayType',
  })

  const regionMappedData = mapDictionaryData('regionDictionary', regionData)
  const districtMappedData = mapDictionaryData('districtDictionary', districtData)
  const summitMappedData = mapDictionaryData(
    'summitDictionary',
    fixedDistrict
      ? summitData?.filter((item) => fixedDistrict.includes(item.mount_rai))
      : summitData,
  )
  const routeMappedData = mapDictionaryData('routeDictionary', routeData)

  const [regionAutocompleteValue, setRegionAutocompleteValue] = useState<MappedDictItem>({
    id: String(rai_reg ?? ''),
    name: String(region_name ?? ''),
    parentId: '',
    secondary: '',
  })
  const [regionInputValue, setRegionInputValue] = React.useState(String(region_name ?? ''))

  const [districtAutocompleteValue, setDistrictAutocompleteValue] = useState<MappedDictItem>({
    id: String(mount_rai ?? ''),
    name: String(rai_name ?? ''),
    parentId: String(rai_reg ?? ''),
    secondary: '',
  })
  const [districtInputValue, setDistrictInputValue] = React.useState(String(rai_name ?? ''))

  const [summitAutocompleteValue, setSummitAutocompleteValue] = useState<MappedDictItem>({
    id: String(rout_mount ?? ''),
    name: String(mount_name ?? ''),
    parentId: String(mount_rai ?? ''),
    secondary: '',
  })
  const [summitInputValue, setSummitInputValue] = React.useState(String(mount_name ?? ''))

  const [routeAutocompleteValue, setRouteAutocompleteValue] = useState<MappedDictItem>({
    id: String(row[nameField ?? 'asc_route'] ?? ''),
    name: String(rout_name ?? ''),
    parentId: String(rout_mount ?? ''),
    secondary: '',
  })
  const [routeInputValue, setRouteInputValue] = React.useState(String(rout_name ?? ''))

  const regionAutocompleteOptions = regionMappedData
  const districtAutocompleteOptions = regionAutocompleteValue.id
    ? districtMappedData.filter((item) => item.parentId === regionAutocompleteValue.id)
    : districtMappedData
  const summitAutocompleteOptions = districtAutocompleteValue.id
    ? summitMappedData.filter((item) => item.parentId === districtAutocompleteValue.id)
    : summitMappedData
  const routeAutocompleteOptions = summitAutocompleteValue.id
    ? routeMappedData.filter((item) => item.parentId === summitAutocompleteValue.id)
    : routeMappedData

  const handleRegionChange = (newValue: MappedDictItem | null) => {
    setRegionAutocompleteValue(newValue ?? { name: '', id: '', parentId: '', secondary: '' })

    setDistrictAutocompleteValue({ name: '', id: '', parentId: '', secondary: '' })
    setDistrictInputValue('')

    setSummitAutocompleteValue({ name: '', id: '', parentId: '', secondary: '' })
    setSummitInputValue('')

    setRouteAutocompleteValue({ name: '', id: '', parentId: '', secondary: '' })
    setRouteInputValue('')
  }

  const handleDistrictChange = (newValue: MappedDictItem | null) => {
    setDistrictAutocompleteValue(newValue ?? { name: '', id: '', parentId: '', secondary: '' })

    setSummitAutocompleteValue({ name: '', id: '', parentId: '', secondary: '' })
    setSummitInputValue('')

    setRouteAutocompleteValue({ name: '', id: '', parentId: '', secondary: '' })
    setRouteInputValue('')
  }

  const handleSummitChange = (newValue: MappedDictItem | null) => {
    setSummitAutocompleteValue(newValue ?? { name: '', id: '', parentId: '', secondary: '' })

    setRouteAutocompleteValue({ name: '', id: '', parentId: '', secondary: '' })
    setRouteInputValue('')
  }

  const apiRef = useGridApiContext()

  const handleSubmit = () => {
    handleClose()

    Promise.resolve(
      apiRef.current.setEditCellValue({ id, field: 'rai_reg', value: regionAutocompleteValue.id }),
    ).catch(notifyRequestError)
    Promise.resolve(
      apiRef.current.setEditCellValue({
        id,
        field: 'region_name',
        value: regionAutocompleteValue.name,
      }),
    ).catch(notifyRequestError)

    Promise.resolve(
      apiRef.current.setEditCellValue({
        id,
        field: 'mount_rai',
        value: districtAutocompleteValue.id,
      }),
    ).catch(notifyRequestError)
    Promise.resolve(
      apiRef.current.setEditCellValue({
        id,
        field: 'rai_name',
        value: districtAutocompleteValue.name,
      }),
    ).catch(notifyRequestError)
    if (finishDictionary === 'routeDictionary' || finishDictionary === 'summitDictionary') {
      Promise.resolve(
        apiRef.current.setEditCellValue({
          id,
          field: 'rout_mount',
          value: summitAutocompleteValue.id,
        }),
      ).catch(notifyRequestError)
      Promise.resolve(
        apiRef.current.setEditCellValue({
          id,
          field: 'mount_name',
          value: summitAutocompleteValue.name,
        }),
      ).catch(notifyRequestError)
    }
    if (finishDictionary === 'routeDictionary') {
      Promise.resolve(
        apiRef.current.setEditCellValue({
          id,
          field: 'asc_route',
          value: routeAutocompleteValue.id,
        }),
      ).catch(notifyRequestError)
      Promise.resolve(
        apiRef.current.setEditCellValue({
          id,
          field: 'rout_name',
          value: routeAutocompleteValue.name,
        }),
      ).catch(notifyRequestError)
    }
    if (nameField) {
      if (finishDictionary === 'districtDictionary')
        Promise.resolve(
          apiRef.current.setEditCellValue({
            id,
            field: nameField,
            value: districtAutocompleteValue.id,
          }),
        ).catch(notifyRequestError)
      if (finishDictionary === 'routeDictionary')
        Promise.resolve(
          apiRef.current.setEditCellValue({
            id,
            field: nameField,
            value: routeAutocompleteValue.id,
          }),
        ).catch(notifyRequestError)
      if (finishDictionary === 'summitDictionary')
        Promise.resolve(
          apiRef.current.setEditCellValue({
            id,
            field: nameField,
            value: summitAutocompleteValue.id,
          }),
        ).catch(notifyRequestError)
    }
  }

  const displayValue = row[displayField]
  let submitDisabled = !districtAutocompleteValue?.id

  const renderOption = (
    props: React.HTMLAttributes<HTMLLIElement>,
    option: MappedDictItem,
    { selected }: { selected: boolean },
  ) => {
    const { key, ...optionProps } = props as React.HTMLAttributes<HTMLLIElement> & {
      key: React.Key
    }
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
  const renderInput = (params: AutocompleteRenderInputParams) => (
    <TextField {...params} sx={{ height: 36, fontSize: 14 }} />
  )

  if (finishDictionary === 'routeDictionary') submitDisabled = !routeAutocompleteValue?.id
  else if (finishDictionary === 'summitDictionary') submitDisabled = !summitAutocompleteValue?.id

  return (
    <>
      <Grid container sx={{ width: '100%' }} flexWrap={'nowrap'} className='selectWithPopup'>
        <Grid flexGrow={2} sx={{ pl: 2, overflow: 'hidden' }}>
          {String(displayValue ?? '')}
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
            {(finishDictionary === 'routeDictionary' ||
              finishDictionary === 'summitDictionary') && (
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
