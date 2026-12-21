import { useState } from 'react'

export function useEditableRows<Row>(source: Row[] | undefined) {
  const [previousSource, setPreviousSource] = useState(source)
  const [rows, setRows] = useState<Row[]>(source ?? [])

  if (source !== previousSource) {
    setPreviousSource(source)
    setRows(source ?? [])
  }

  return [rows, setRows] as const
}
