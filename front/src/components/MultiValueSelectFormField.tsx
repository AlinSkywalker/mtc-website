import React from 'react'
import MenuItem from '@mui/material/MenuItem'
import FormControl from '@mui/material/FormControl'
import Select from '@mui/material/Select'
import { useFetchDictionaryByName } from '../queries/dictionary'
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

export interface DictionaryItem {
  id: number | string
  name?: string
  cont_desc?: string
  [key: string]: unknown
}

interface MultiValueSelectFormFieldProps {
  dictionaryName: string
  nameList: string[]
  idList: string[]
  onChange: (ids: string[], names: string[]) => void
}

export function MultiValueSelectFormField({ dictionaryName, nameList, idList, onChange }: MultiValueSelectFormFieldProps) {
  const { data: dictionaryData } = useFetchDictionaryByName({
    dictionaryName,
    returnType: 'objectType',
  })

  const [personName, setPersonName] = React.useState<string[]>(nameList)
  const [personId, setPersonId] = React.useState<string[]>(idList)

  const handleChange = (event: unknown) => {
    const value = (event as { target: { value: unknown } }).target.value
    const valueArray = typeof value === 'string' ? value.split(',') : (value as string[])
    const dict = dictionaryData as unknown as Record<string, DictionaryItem> | undefined
    const newPersonName = valueArray.map((item) => dict?.[item]?.name || '')
    setPersonName(newPersonName)
    setPersonId(valueArray)
  }
  const handleWriteToField = () => {
    onChange(personId, personName)
  }

  const dict = dictionaryData as unknown as Record<string, DictionaryItem> | undefined

  return (
    <FormControl fullWidth variant='standard' sx={{ padding: '0 10px' }}>
      <Select
        id='demo-simple-select'
        value={personId}
        onChange={handleChange as never}
        renderValue={(selected) => {
          return (selected as string[]).map((item) => dict?.[item]?.name || '').join(', ')
        }}
        MenuProps={MenuProps}
        multiple
        onClose={handleWriteToField}
      >
        {dictionaryData &&
          Object.values(dictionaryData as unknown as Record<string, DictionaryItem>).map((item, index) => {
            return (
              <MenuItem value={item.id} key={index}>
                <Checkbox checked={personId.includes(String(item.id))} sx={{ p: 0.5 }} />
                <ListItemText
                  primary={item.name}
                  sx={{ width: '100%', whiteSpace: 'normal' }}
                  secondary={item.cont_desc}
                />
              </MenuItem>
            )
          })}
      </Select>
    </FormControl>
  )
}
