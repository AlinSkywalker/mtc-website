import { notifyRequestError } from '../../utils/asyncAction'
import React from 'react'
import { unstable_useEnhancedEffect as useEnhancedEffect } from '@mui/utils'
import MenuItem from '@mui/material/MenuItem'
import FormControl from '@mui/material/FormControl'
import Select from '@mui/material/Select'
import { useFetchDictionaryByName } from '../../queries/dictionary'
import { useGridApiContext, type GridRowId } from '@mui/x-data-grid'
import ListItemText from '@mui/material/ListItemText'
import Checkbox from '@mui/material/Checkbox'

const ITEM_HEIGHT = 48
const ITEM_PADDING_TOP = 8
const MenuProps = {
  PaperProps: {
    style: {
      maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
      width: 250,
    },
  },
  sx: { maxWidth: 800 },
}

export interface DictionaryItemForSelect {
  id: number | string
  name?: string
  cont_desc?: string
}

interface MultiValueSelectEditInputCellProps {
  id: GridRowId
  value?: unknown
  field: string
  hasFocus: boolean
  dictionaryName: string
  nameListField: string
  idListField: string
  row: Record<string, unknown>
  displayNameField: string
}

export function MultiValueSelectEditInputCell({
  id,
  value,
  field,
  hasFocus,
  dictionaryName,
  nameListField,
  idListField,
  row,
  displayNameField,
}: MultiValueSelectEditInputCellProps) {
  const { data: dictionaryData } = useFetchDictionaryByName({
    dictionaryName,
    returnType: 'objectType',
  })

  const nameList = row[nameListField] as string[]
  const idList = row[idListField] as string[]

  const apiRef = useGridApiContext()
  const ref = React.useRef<HTMLInputElement | null>(null)

  const [personName, setPersonName] = React.useState<string[]>(nameList)
  const [personId, setPersonId] = React.useState<string[]>(idList)

  const handleChange = (event: unknown) => {
    const value = (event as { target: { value: unknown } }).target.value
    const valueArray = typeof value === 'string' ? value.split(',') : (value as string[])
    const dict = dictionaryData as unknown as Record<string, DictionaryItemForSelect> | undefined
    const newPersonName = valueArray.map((item) => dict?.[item]?.name ?? '')
    setPersonName(newPersonName)
    setPersonId(valueArray)
  }
  const handleWriteToRow = () => {
    Promise.resolve(
      apiRef.current.setEditCellValue({
        id,
        field: displayNameField,
        value: personName.join(', '),
      }),
    ).catch(notifyRequestError)
    Promise.resolve(
      apiRef.current.setEditCellValue({ id, field: nameListField, value: personName }),
    ).catch(notifyRequestError)
    Promise.resolve(
      apiRef.current.setEditCellValue({ id, field: idListField, value: personId }),
    ).catch(notifyRequestError)
  }

  useEnhancedEffect(() => {
    if (hasFocus && ref.current) {
      ref.current.focus()
    }
  }, [hasFocus, value])

  const dict = dictionaryData as unknown as Record<string, DictionaryItemForSelect> | undefined

  return (
    <FormControl fullWidth variant='standard' sx={{ padding: '0 10px' }}>
      <Select
        id='demo-simple-select'
        value={personId}
        onChange={handleChange as never}
        renderValue={(selected) => {
          return selected.map((item) => dict?.[item]?.name ?? '').join(', ')
        }}
        MenuProps={MenuProps}
        multiple
        onClose={handleWriteToRow}
      >
        {dictionaryData &&
          Object.values(dictionaryData as unknown as Record<string, DictionaryItemForSelect>).map(
            (item) => {
              return (
                <MenuItem value={item.id} key={item.id}>
                  <Checkbox checked={personId.includes(String(item.id))} sx={{ p: 0.5 }} />
                  <ListItemText
                    primary={item.name}
                    sx={{ width: '100%', whiteSpace: 'normal' }}
                    secondary={item.cont_desc}
                  />
                </MenuItem>
              )
            },
          )}
      </Select>
    </FormControl>
  )
}
