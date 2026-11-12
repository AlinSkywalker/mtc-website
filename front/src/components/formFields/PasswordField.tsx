import React, { useState } from 'react'
import TextField from '@mui/material/TextField'
import { IconButton } from '@mui/material'
import Visibility from '@mui/icons-material/Visibility'
import VisibilityOff from '@mui/icons-material/VisibilityOff'
import { FieldError, ControllerRenderProps, FieldValues, UseFormStateReturn } from 'react-hook-form'

interface PasswordFieldProps {
  field: ControllerRenderProps<FieldValues, any>
  errors: Record<string, FieldError | undefined>
  label: string
}

export const PasswordField: React.FC<PasswordFieldProps> = ({ field, errors, label }) => {
  const [showPassword, setShowPassword] = useState(false)

  const handleClickShowPassword = () => setShowPassword(!showPassword)
  const handleMouseDownPassword = (event: React.MouseEvent<HTMLButtonElement>) => event.preventDefault()

  return (
    <TextField
      {...field}
      variant='outlined'
      label={label}
      type={showPassword ? 'text' : 'password'}
      error={!!errors[field.name]}
      helperText={errors[field.name]?.message}
      fullWidth
      slotProps={{
        input: {
          endAdornment: (
            <IconButton
              aria-label='toggle password visibility'
              onClick={handleClickShowPassword}
              onMouseDown={handleMouseDownPassword}
              edge='end'
            >
              {showPassword ? <VisibilityOff /> : <Visibility />}
            </IconButton>
          ),
        },
      }}
    />
  )
}
