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

export function DistrictSelectMenu({
  id,
  row,
  nameField,
}: {
  id: GridRowId
  row: Record<string, unknown>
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
  const { region_name, rai_reg, rai_name } = row
  const initialDistrictId = row[nameField ?? ''] as string
  const { data: regionData } = useFetchDictionaryByName({
    dictionaryName: 'regionDictionary',
    returnType: 'arrayType',
  })
  const { data: districtData } = useFetchDictionaryByName({
    dictionaryName: 'districtDictionary',
    returnType: 'arrayType',
  })

  const regionMappedData = mapDictionaryData('regionDictionary', regionData as Record<string, unknown>[])
  const districtMappedData = mapDictionaryData('districtDictionary', districtData as Record<string, unknown>[])

  const [regionAutocompleteOptions, setRegionAutocompleteOptions] = useState<MappedDictItem[]>(regionMappedData)
  const [regionAutocompleteValue, setRegionAutocompleteValue] = useState<MappedDictItem>({
    id: String(rai_reg ?? ''),
    name: String(region_name ?? ''),
    parentId: '',
  })
  const [regionInputValue, setRegionInputValue] = React.useState(String(region_name ?? ''))

  const [districtAutocompleteOptions, setDistrictAutocompleteOptions] = useState<MappedDictItem[]>(districtMappedData)
  const [districtAutocompleteValue, setDistrictAutocompleteValue] = useState<MappedDictItem>({
    id: initialDistrictId || '',
    name: String(rai_name ?? ''),
    parentId: String(rai_reg ?? ''),
  })
  const [districtInputValue, setDistrictInputValue] = React.useState(String(rai_name ?? ''))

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

  const handleRegionChange = (newValue: MappedDictItem | null) => {
    setRegionAutocompleteValue(newValue ?? regionAutocompleteValue)

    setDistrictAutocompleteValue({ name: '', id: '', parentId: '' })
    setDistrictInputValue('')

    setDistrictAutocompleteOptions(
      newValue
        ? districtMappedData.filter((item) => item.parentId === newValue.id)
        : districtMappedData,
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
    apiRef.current.setEditCellValue({ id, field: nameField ?? '', value: districtAutocompleteValue.id })
    apiRef.current.setEditCellValue({
      id,
      field: 'rai_name',
      value: districtAutocompleteValue.name,
    })
  }

  const renderInput = (params: AutocompleteRenderInputParams) => <TextField {...params} sx={{ height: 36, fontSize: 14 }} />

  return (
    <>
      <Grid container sx={{ width: '100%' }} flexWrap={'nowrap'}>
        <Grid flexGrow={2} sx={{ pl: 2, overflow: 'hidden' }}>
          {String(rai_name)}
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
                setDistrictAutocompleteValue(newValue ?? districtAutocompleteValue)
              }}
              onInputChange={(event, newInputValue) => {
                setDistrictInputValue(newInputValue)
              }}
              fullWidth
            />
            <Button
              onClick={handleSubmit}
              disabled={!districtAutocompleteValue.id}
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
