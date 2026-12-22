import { notifyRequestError } from '../../utils/asyncAction'
import React, { useState } from 'react'
import { unstable_useEnhancedEffect as useEnhancedEffect } from '@mui/utils'
import MenuItem from '@mui/material/MenuItem'
import ListItemText from '@mui/material/ListItemText'
import TextField from '@mui/material/TextField'
import Autocomplete from '@mui/material/Autocomplete'
import { useFetchDictionaryByName } from '../../queries/dictionary'
import { useGridApiContext, type GridApi, type GridRowId } from '@mui/x-data-grid'
import { dateLabel } from '../../components/publicEvent/shared'

interface DictionaryMappedItem {
  id: string | number
  name: string
  item: Record<string, unknown>
  secondary: string
}

type QueryResult = { data: unknown }

type QuerySource<Params> =
  | { hook?: undefined; hookParams?: undefined }
  | { hook: () => QueryResult; hookParams?: undefined }
  | { hook: (params: Params) => QueryResult; hookParams: NoInfer<Params> }

export type DictionarySelectionCallback = (
  id: GridRowId,
  row: Record<string, unknown>,
  api: GridApi,
  option: DictionaryMappedItem | null,
) => void

type SelectEditInputCellProps<Params> = QuerySource<Params> & {
  id: GridRowId
  field?: string
  value?: unknown
  hasFocus?: boolean
  row: Record<string, unknown>
  dictionaryName?: string
  nameField?: string
  pickMap?: Record<string, string>
  secondarySource?: string
  secondarySourceArray?: string[]
  selectCallback?: DictionarySelectionCallback
}

function dictionaryText(value: unknown): string {
  return typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean'
    ? String(value)
    : ''
}

function dictionaryDate(value: unknown) {
  return dateLabel(typeof value === 'string' || value instanceof Date ? value : undefined, 'dd.MM')
}

function mapDictionaryData(
  dictionaryName: string,
  dictionaryData: unknown[] = [],
  secondarySource: string | undefined,
  secondarySourceArray: string[] = [],
): DictionaryMappedItem[] {
  const items = dictionaryData.filter(
    (item): item is Record<string, unknown> =>
      typeof item === 'object' && item !== null && !Array.isArray(item),
  )
  return items.map((item) => {
    let itemName: string
    let secondary = ''
    if (secondarySourceArray.length !== 0) {
      const secondareArray = secondarySourceArray.map((secondarySourceItem) =>
        dictionaryText(item[secondarySourceItem]),
      )
      secondary = secondareArray.join(', ')
    } else if (secondarySource) secondary = dictionaryText(item[secondarySource])
    let id = item.id
    switch (dictionaryName) {
      case 'regionDictionary':
        itemName = dictionaryText(item.region_name)
        break
      case 'cityDictionary':
        itemName = dictionaryText(item.name_city)
        break
      case 'districtDictionary':
        itemName = dictionaryText(item.rai_name)
        break
      case 'laboratoryDictionary':
        itemName = dictionaryText(item.laba_name)
        break
      case 'laboratoryRouteDictionary':
        itemName = dictionaryText(item.labatr_name)
        break
      case 'summitDictionary':
        itemName = dictionaryText(item.mount_name)
        break
      case 'routeDictionary':
        itemName = dictionaryText(item.rout_name)
        break
      case 'contractorDictionary':
        itemName = dictionaryText(item.cont_fio)
        break
      case 'baseDictionary':
        itemName = dictionaryText(item.base_name)
        break
      case 'members':
        itemName = dictionaryText(item.fio)
        if (secondarySource === 'alprazr') secondary = `Разряд: ${secondary}`
        else if (secondarySource === 'alpinstr') secondary = `Инструктор: ${secondary} категории`
        break
      case 'events':
        itemName = dictionaryText(item.event_name)
        break
      case 'departMembers':
        id = item.member_id
        itemName = dictionaryText(item.member_fio)
        break
      case 'baseHouseDictionary':
        itemName = dictionaryText(item.basefd_name)
        break
      case 'baseHouseRoomDictionary':
        itemName = dictionaryText(item.basenom_name)
        break
      case 'department':
        itemName = `${dictionaryText(item.depart_tip)} ${dictionaryText(item.depart_name)}`
        if (secondarySource === 'date') {
          secondary = `${dictionaryDate(item.depart_dates)} - ${dictionaryDate(item.depart_datef)}`
        }
        break
      case 'subektDictionary':
        itemName = `${dictionaryText(item.count_name)}, ${dictionaryText(item.okr_name)}, ${dictionaryText(item.sub_name)}`
        break
      case 'storage':
        itemName = `${dictionaryText(item.stor_name)}`
        break
      case 'equipment_type':
        itemName = `${dictionaryText(item.equip_name)}`
        break
      default:
        itemName = ''
        secondary = ''
        break
    }
    return { id: dictionaryText(id), name: itemName, item, secondary }
  })
}

export function SelectEditInputCell<Params>({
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
}: SelectEditInputCellProps<Params>) {
  const useDefaultOptions = () =>
    useFetchDictionaryByName({ dictionaryName: dictionaryName ?? '', returnType: 'arrayType' })
  const useOptions = hook ?? useDefaultOptions
  const { data } = useOptions(hookParams as Params)

  const initialLabel = dictionaryText(value)
  const selectedId = row[nameField ?? '']
  const [autocompleteValue, setAutocompleteValue] = useState<DictionaryMappedItem>({
    id: typeof selectedId === 'string' || typeof selectedId === 'number' ? String(selectedId) : '',
    name: initialLabel,
    item: {},
    secondary: '',
  })
  const [inputValue, setInputValue] = React.useState(initialLabel)

  const dictionaryData = mapDictionaryData(
    dictionaryName || '',
    Array.isArray(data) ? data : undefined,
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
      selectCallback(id, row, apiRef.current, newValue)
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
      renderOption={(props: React.HTMLAttributes<HTMLLIElement> & { key?: unknown }, option) => {
        const { key, ...optionProps } = props
        return (
          <MenuItem
            value={option.id}
            key={typeof key === 'string' || typeof key === 'number' ? key : option.id}
            {...optionProps}
          >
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
