import React from 'react'
import Grid from '@mui/material/Grid'
import { CircularProgress, IconButton, Popover, Typography } from '@mui/material'
import CloseIcon from '@mui/icons-material/Close'
import { useExternalFetchBase } from '../queries/dictionary'

interface EventBasePopoverProps {
  baseId: string
  anchorEl: HTMLElement | null
  setAnchorEl: (el: HTMLElement | null) => void
  open: boolean
}

export const EventBasePopover: React.FC<EventBasePopoverProps> = ({
  baseId,
  anchorEl,
  setAnchorEl,
  open,
}) => {
  const { data: baseData, isLoading } = useExternalFetchBase(baseId)
  const base = baseData as { base_name?: string; base_desc?: string } | undefined

  const handleClose = (event: React.MouseEvent) => {
    event.stopPropagation()
    setAnchorEl(null)
  }

  return (
    <Popover
      open={open}
      anchorEl={anchorEl}
      onClose={handleClose}
      anchorOrigin={{
        vertical: 'bottom',
        horizontal: 'left',
      }}
    >
      <Grid container spacing={2} sx={{ p: 2, maxHeight: 350 }}>
        <Grid sx={{ maxWidth: 400 }}>
          {isLoading && <CircularProgress />}
          {!isLoading && (
            <>
              <Typography sx={{ fontWeight: 'bold' }}>{base?.base_name}</Typography>
              <Typography sx={{ whiteSpace: 'pre-wrap' }}>{base?.base_desc}</Typography>
            </>
          )}
        </Grid>
        <Grid sx={{ width: 20 }}>
          <IconButton
            aria-label='close'
            onClick={handleClose}
            sx={(theme) => ({
              position: 'absolute',
              right: 8,
              top: 8,
              color: theme.palette.grey[500],
            })}
          >
            <CloseIcon />
          </IconButton>
        </Grid>
      </Grid>
    </Popover>
  )
}
