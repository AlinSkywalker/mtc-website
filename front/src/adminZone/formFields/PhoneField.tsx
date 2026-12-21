import type { Ref } from 'react'
import TextField, { type TextFieldProps } from '@mui/material/TextField'

interface PhoneFieldProps extends Omit<TextFieldProps, 'inputRef' | 'ref'> {
  ref?: Ref<HTMLInputElement>
}

export function PhoneField({ ref, ...props }: PhoneFieldProps) {
  return <TextField {...props} inputRef={ref} fullWidth variant='outlined' />
}
