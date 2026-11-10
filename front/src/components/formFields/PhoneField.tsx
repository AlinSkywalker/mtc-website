import { forwardRef } from 'react'
import TextField, { TextFieldProps } from '@mui/material/TextField'

interface PhoneFieldProps extends Omit<TextFieldProps, 'inputRef'> {}

export const PhoneField = forwardRef<HTMLInputElement, PhoneFieldProps>((props, ref) => {
  return (
    <TextField
      {...props}
      inputRef={ref}
      fullWidth
      variant='outlined'
    />
  )
})
