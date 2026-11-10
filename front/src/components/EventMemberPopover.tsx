import React from 'react'
import Grid from '@mui/material/Grid'
import { CircularProgress, IconButton, Popover, Typography } from '@mui/material'
import CloseIcon from '@mui/icons-material/Close'
import { useExternalFetchMember } from '../queries/member'

interface EventMemberPopoverProps {
  memberId: number
  anchorEl: HTMLElement | null
  setAnchorEl: (el: HTMLElement | null) => void
  open: boolean
}

export const EventMemberPopover: React.FC<EventMemberPopoverProps> = ({
  memberId,
  anchorEl,
  setAnchorEl,
  open,
}) => {
  const { data, isLoading } = useExternalFetchMember(memberId)
  const member = data as { member_photo?: string; fio?: string; about_me?: string } | undefined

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
        <img alt='' src={member?.member_photo} width='200' height='200' />
        <Grid sx={{ maxWidth: 400 }}>
          {isLoading && <CircularProgress />}
          {!isLoading && (
            <>
              {' '}
              <Typography sx={{ fontWeight: 'bold' }}>{member?.fio}</Typography>
              <Typography sx={{ whiteSpace: 'pre-wrap' }}>{member?.about_me}</Typography>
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
