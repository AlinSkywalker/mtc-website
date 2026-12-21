import { notifyRequestError } from '../../utils/asyncAction'
import React, { useState } from 'react'
import { unstable_useEnhancedEffect as useEnhancedEffect } from '@mui/utils'
import MenuItem from '@mui/material/MenuItem'
import ListItemText from '@mui/material/ListItemText'
import TextField from '@mui/material/TextField'
import Autocomplete from '@mui/material/Autocomplete'
import { useFetchDictionaryByName } from '../../queries/dictionary'
import { GridCellParams, useGridApiContext, type GridRowId } from '@mui/x-data-grid'
import { format } from 'date-fns'

interface DictionaryMappedItem {
  id: string | number
  name: string
  item: Record<string, unknown>
  secondary: string
}

interface SelectEditInputCellProps extends Partial<GridCellParams> {
  id: GridRowId
  dictionaryName?: string
  nameField?: string
  hook?: (params: { dictionaryName: string; returnType: string }) => {
    isLoading: boolean
    data: unknown
  }
  hookParams?: Record<string, unknown>
  pickMap?: Record<string, string>
  secondarySource?: string
  secondarySourceArray?: string[]
  selectCallback?: (
    id: GridRowId,
    row: Record<string, unknown>,
    apiRef: any,
    newValue: DictionaryMappedItem | null,
  ) => void
}

function mapDictionaryData(
  dictionaryName: string,
  dictionaryData: unknown[] = [],
  secondarySource: string | undefined,
  secondarySourceArray: string[] = [],
): DictionaryMappedItem[] {
  return (dictionaryData as Record<string, unknown>[]).map((item) => {
    let itemName = ''
    let secondary = ''
    if (secondarySourceArray.length !== 0) {
      const secondareArray = secondarySourceArray.map((secondarySourceItem) =>
        String(item[secondarySourceItem] ?? ''),
      )
      secondary = secondareArray.join(', ')
    } else if (secondarySource) secondary = String(item[secondarySource] ?? '')
    let id = item.id
    switch (dictionaryName) {
      case 'regionDictionary':
        itemName = String(item.region_name ?? '')
        break
      case 'cityDictionary':
        itemName = String(item.name_city ?? '')
        break
      case 'districtDictionary':
        itemName = String(item.rai_name ?? '')
        break
      case 'laboratoryDictionary':
        itemName = String(item.laba_name ?? '')
        break
      case 'laboratoryRouteDictionary':
        itemName = String(item.labatr_name ?? '')
        break
      case 'summitDictionary':
        itemName = String(item.mount_name ?? '')
        break
      case 'routeDictionary':
        itemName = String(item.rout_name ?? '')
        break
      case 'contractorDictionary':
        itemName = String(item.cont_fio ?? '')
        break
      case 'baseDictionary':
        itemName = String(item.base_name ?? '')
        break
      case 'members':
        itemName = String(item.fio ?? '')
        if (secondarySource === 'alprazr') secondary = `Разряд: ${secondary}`
        else if (secondarySource === 'alpinstr') secondary = `Инструктор: ${secondary} категории`
        break
      case 'events':
        itemName = String(item.event_name ?? '')
        break
      case 'departMembers':
        id = item.member_id
        itemName = String(item.member_fio ?? '')
        break
      case 'baseHouseDictionary':
        itemName = String(item.basefd_name ?? '')
        break
      case 'baseHouseRoomDictionary':
        itemName = String(item.basenom_name ?? '')
        break
      case 'department':
        itemName = `${item.depart_tip} ${item.depart_name}`
        if (secondarySource === 'date') {
          secondary = `${format(item.depart_dates as string, 'dd.MM')} - ${format(item.depart_datef as string, 'dd.MM')}`
        }
        break
      case 'subektDictionary':
        itemName = `${item.count_name}, ${item.okr_name}, ${item.sub_name}`
        break
      case 'storage':
        itemName = `${item.stor_name}`
        break
      case 'equipment_type':
        itemName = `${item.equip_name}`
        break
      default:
        itemName = ''
        secondary = ''
        break
    }
    return { id: String(id ?? ''), name: itemName, item, secondary }
  })
}

export function SelectEditInputCell({
  id,
  value,
  field,
  hasFocus,
  dictionaryName,
  nameField,
  hook,
  hookParams,
  pickMap,
  secondarySource = '',
  secondarySourceArray = [],
  selectCallback,
  row,
}: SelectEditInputCellProps) {
  const queryHook = hook ?? useFetchDictionaryByName
  const queryHookParams = hookParams ?? { dictionaryName, returnType: 'arrayType' }
  const { data } = queryHook(queryHookParams as { dictionaryName: string; returnType: string })

  const initialLabel = String(value ?? '')
  const [autocompleteValue, setAutocompleteValue] = useState<DictionaryMappedItem>({
    id: String(row[nameField || ''] ?? ''),
    name: initialLabel,
    item: {},
    secondary: '',
  })
  const [inputValue, setInputValue] = React.useState(initialLabel)

  const dictionaryData = mapDictionaryData(
    dictionaryName || '',
    data as unknown[],
    secondarySource,
    secondarySourceArray,
  )
  const apiRef = useGridApiContext()
  const ref = React.useRef<HTMLInputElement | null>(null)

  const handleChange = (newValue: DictionaryMappedItem | null) => {
    setAutocompleteValue(newValue ?? autocompleteValue)
    Promise.resolve(
      apiRef.current.setEditCellValue({ id, field: field || '', value: newValue?.name || '' }),
    ).catch(notifyRequestError)
    Promise.resolve(
      apiRef.current.setEditCellValue({ id, field: nameField || '', value: newValue?.id || '' }),
    ).catch(notifyRequestError)
    if (pickMap) {
      Object.keys(pickMap).forEach((pickMapItem) => {
        Promise.resolve(
          apiRef.current.setEditCellValue({
            id,
            field: pickMapItem,
            value: newValue?.item?.[pickMapItem],
          }),
        ).catch(notifyRequestError)
      })
    }
    if (selectCallback) {
      selectCallback(id, row, apiRef, newValue)
    }
  }

  useEnhancedEffect(() => {
    if (hasFocus && ref.current) {
      ref.current.focus()
    }
  }, [hasFocus, value])

  return (
    <Autocomplete
      id='demo-simple-select'
      value={autocompleteValue}
      inputValue={inputValue}
      size='small'
      renderInput={(params) => <TextField {...params} sx={{ height: 36, fontSize: 14 }} />}
      options={dictionaryData}
      getOptionLabel={(option) =>
        option.secondary ? `${option.name} (${option.secondary})` : option.name
      }
      onChange={(event, newValue) => {
        handleChange(newValue)
      }}
      onInputChange={(event, newInputValue) => {
        setInputValue(newInputValue)
      }}
      fullWidth
      renderOption={(props, option, { selected }) => {
        const { key, ...optionProps } = props
        return (
          <MenuItem value={option.id} key={key} {...optionProps}>
            <ListItemText
              primary={option.name}
              sx={{ width: '100%', whiteSpace: 'normal' }}
              secondary={option.secondary}
            />
          </MenuItem>
        )
      }}
    />
  )
}
