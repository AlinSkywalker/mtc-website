import React from 'react'
import { GridEditDateInput } from './GridEditDateInput'

export const WrappedGridEditDateInput = React.forwardRef(function WrappedGridEditDateInput(
  props: { InputProps?: Record<string, unknown>; focused?: boolean; [key: string]: unknown },
  ref: React.Ref<HTMLDivElement>,
) {
  const { InputProps, focused, ...other } = props
  return <GridEditDateInput fullWidth {...InputProps} {...other} ref={ref} />
})
