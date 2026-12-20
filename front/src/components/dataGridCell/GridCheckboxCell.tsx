import { Checkbox } from '@mui/material'

export function GridCheckboxCell({ value }: { value: boolean }) {
  return <Checkbox checked={value} disabled />
}
