import { notifyRequestError } from '../../utils/asyncAction'
import React from 'react'
import { useGridApiContext, type GridColDef } from '@mui/x-data-grid'
import InputBase from '@mui/material/InputBase'
import Popper from '@mui/material/Popper'
import Paper from '@mui/material/Paper'

function EditTextarea({
  id,
  field,
  value,
  colDef,
  hasFocus,
}: {
  id: string
  field: string
  value: string
  colDef: { computedWidth?: number }
  hasFocus: boolean
}) {
  const [valueState, setValueState] = React.useState(value)
  const [anchorEl, setAnchorEl] = React.useState<HTMLElement | null>()
  const [inputRef, setInputRef] = React.useState<HTMLInputElement | null>(null)
  const apiRef = useGridApiContext()

  React.useLayoutEffect(() => {
    if (hasFocus && inputRef) {
      inputRef.focus()
    }
  }, [hasFocus, inputRef])

  const handleRef = React.useCallback((el: HTMLElement | null) => {
    setAnchorEl(el)
  }, [])

  const handleChange = React.useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const newValue = event.target.value
      setValueState(newValue)
      Promise.resolve(
        apiRef.current.setEditCellValue({ id, field, value: newValue, debounceMs: 200 }, event),
      ).catch(notifyRequestError)
    },
    [apiRef, field, id],
  )

  return (
    <div style={{ position: 'relative', alignSelf: 'flex-start' }}>
      <div
        ref={handleRef}
        style={{
          height: 1,
          width: colDef.computedWidth,
          display: 'block',
          position: 'absolute',
          top: 0,
        }}
      />
      {anchorEl && (
        <Popper open anchorEl={anchorEl} placement='bottom-start'>
          <Paper elevation={1} sx={{ p: 1, minWidth: colDef.computedWidth }}>
            <InputBase
              multiline
              rows={4}
              value={valueState}
              sx={{ textarea: { resize: 'both' }, width: '100%' }}
              onChange={handleChange}
              inputRef={(ref: HTMLInputElement | null) => setInputRef(ref)}
            />
          </Paper>
        </Popper>
      )}
    </div>
  )
}

export const multilineColumnType = {
  type: 'string',
  renderEditCell: (params: {
    id: string
    field: string
    value: string
    colDef: { computedWidth?: number }
    hasFocus: boolean
  }) => <EditTextarea {...params} />,
} as Partial<GridColDef>
