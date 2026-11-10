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

interface MappedDictItem {
  id: string | number
  name: string
  parentId: string
}

function mapDictionaryData(dictionaryName: string, dictionaryData: Record<string, unknown>[] = []): MappedDictItem[] {
  return dictionaryData.map((item) => ({
    id: String(item.id ?? ''),
    name: String(item.region_name ?? item.city_name ?? item.rai_name ?? item.laba_name ?? item.mount_name ?? item.rout_name ?? item.cont_fio ?? item.base_name ?? ''),
    parentId: String(item.rai_reg ?? item.mount_rai ?? ''),
  }))
}

export function MountSelectMenu({
  id,
  row,
}: {
  id: GridRowId
  row: Record<string, unknown>
}) {
  const [anchorEl, setAnchorEl] = React.useState<HTMLElement | null>(null)
  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget)
  }

  const handleClose = () => {
    setAnchorEl(null)
  }

  const open = Boolean(anchorEl)
  const { region_name, rai_reg, rai_name, mount_rai, mount_name, rout_mount } = row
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

  const regionMappedData = mapDictionaryData('regionDictionary', regionData as Record<string, unknown>[])
  const districtMappedData = mapDictionaryData('districtDictionary', districtData as Record<string, unknown>[])
  const summitMappedData = mapDictionaryData('summitDictionary', summitData as Record<string, unknown>[])

  const [regionAutocompleteOptions, setRegionAutocompleteOptions] = useState<MappedDictItem[]>(regionMappedData)
  const [regionAutocompleteValue, setRegionAutocompleteValue] = useState<MappedDictItem>({
    id: String(rai_reg ?? ''),
    name: String(region_name ?? ''),
    parentId: '',
  })
  const [regionInputValue, setRegionInputValue] = React.useState(String(region_name ?? ''))

  const [districtAutocompleteOptions, setDistrictAutocompleteOptions] = useState<MappedDictItem[]>(districtMappedData)
  const [districtAutocompleteValue, setDistrictAutocompleteValue] = useState<MappedDictItem>({
    id: String(mount_rai ?? ''),
    name: String(rai_name ?? ''),
    parentId: String(rai_reg ?? ''),
  })
  const [districtInputValue, setDistrictInputValue] = React.useState(String(rai_name ?? ''))

  const [summitAutocompleteOptions, setSummitAutocompleteOptions] = useState<MappedDictItem[]>(summitMappedData)
  const [summitAutocompleteValue, setSummitAutocompleteValue] = useState<MappedDictItem>({
    id: String(rout_mount ?? ''),
    name: String(mount_name ?? ''),
    parentId: String(mount_rai ?? ''),
  })
  const [summitInputValue, setSummitInputValue] = React.useState(String(mount_name ?? ''))

  useEffect(() => {
    setRegionAutocompleteOptions(regionMappedData)
  }, [regionData])

  useEffect(() => {
    let newDistrictData = districtMappedData
    if (rai_reg) {
      newDistrictData = newDistrictData.filter((item) => item.parentId === String(rai_reg))
    }
    setDistrictAutocompleteOptions(newDistrictData)
  }, [districtData])

  useEffect(() => {
    let newSummitData = summitMappedData
    if (mount_rai) {
      newSummitData = newSummitData.filter((item) => item.parentId === String(mount_rai))
    }
    setSummitAutocompleteOptions(newSummitData)
  }, [summitData])

  const handleRegionChange = (newValue: MappedDictItem | null) => {
    setRegionAutocompleteValue(newValue ?? regionAutocompleteValue)

    setDistrictAutocompleteValue({ name: '', id: '', parentId: '' })
    setDistrictInputValue('')

    setSummitAutocompleteValue({ name: '', id: '', parentId: '' })
    setSummitInputValue('')

    setDistrictAutocompleteOptions(
      newValue
        ? districtMappedData.filter((item) => item.parentId === newValue.id)
        : districtMappedData,
    )
  }

  const handleDistrictChange = (newValue: MappedDictItem | null) => {
    setDistrictAutocompleteValue(newValue ?? districtAutocompleteValue)

    setSummitAutocompleteValue({ name: '', id: '', parentId: '' })
    setSummitInputValue('')

    setSummitAutocompleteOptions(
      newValue ? summitMappedData.filter((item) => item.parentId === newValue.id) : summitMappedData,
    )
  }

  const apiRef = useGridApiContext()

  const handleSubmit = () => {
    handleClose()
    apiRef.current.setEditCellValue({
      id,
      field: 'region_name',
      value: regionAutocompleteValue.name,
    })
    apiRef.current.setEditCellValue({ id, field: 'rai_reg ', value: regionAutocompleteValue.id })
    apiRef.current.setEditCellValue({ id, field: 'mount_rai', value: districtAutocompleteValue.id })
    apiRef.current.setEditCellValue({
      id,
      field: 'rai_name',
      value: districtAutocompleteValue.name,
    })
    apiRef.current.setEditCellValue({ id, field: 'rout_mount', value: summitAutocompleteValue.id })
    apiRef.current.setEditCellValue({
      id,
      field: 'mount_name',
      value: summitAutocompleteValue.name,
    })
  }

  const renderInput = (params: AutocompleteRenderInputParams) => <TextField {...params} sx={{ height: 36, fontSize: 14 }} />

  return (
    <>
      <Grid container sx={{ width: '100%' }} flexWrap={'nowrap'} className='selectWithPopup'>
        <Grid flexGrow={2} sx={{ pl: 2, overflow: 'hidden' }}>
          {String(mount_name)}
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
            <Autocomplete
              id='demo-simple-select'
              value={summitAutocompleteValue}
              inputValue={summitInputValue}
              size='small'
              renderInput={renderInput}
              options={summitAutocompleteOptions}
              getOptionLabel={(option) => option.name}
              onChange={(event, newValue) => {
                setSummitAutocompleteValue(newValue ?? summitAutocompleteValue)
              }}
              onInputChange={(event, newInputValue) => {
                setSummitInputValue(newInputValue)
              }}
              fullWidth
            />
            <Button
              onClick={handleSubmit}
              disabled={!summitAutocompleteValue.id}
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
