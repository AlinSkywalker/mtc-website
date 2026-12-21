import type { Ref } from 'react'
import { GridEditDateInput } from './GridEditDateInput'

interface Props {
  ref?: Ref<HTMLDivElement>
  InputProps?: Record<string, unknown>
  focused?: boolean
  [key: string]: unknown
}

export function WrappedGridEditDateInput({ ref, InputProps, focused: _focused, ...other }: Props) {
  return <GridEditDateInput fullWidth {...InputProps} {...other} ref={ref} />
}
