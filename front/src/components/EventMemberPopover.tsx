import { Popover } from '@mui/material'
import { X } from 'lucide-react'
import { useExternalFetchMember } from '../queries/member'
import defaultImage from '../assets/default_profile.jpg'
import { Button } from './ui/button'

interface EventMemberPopoverProps {
  memberId: number
  anchorEl: HTMLElement | null
  setAnchorEl: (el: HTMLElement | null) => void
  open: boolean
}

export function EventMemberPopover({
  memberId,
  anchorEl,
  setAnchorEl,
  open,
}: EventMemberPopoverProps) {
  const { data: member, isLoading, isError } = useExternalFetchMember(memberId)
  const close = () => setAnchorEl(null)

  return (
    <Popover
      open={open}
      anchorEl={anchorEl}
      onClose={close}
      onClick={(event) => event.stopPropagation()}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      slotProps={{
        paper: { sx: { width: 440, borderRadius: '10px', boxShadow: '0 8px 32px #131b2626' } },
      }}
    >
      <section
        role='dialog'
        aria-label='Информация об участнике'
        className='club relative rounded-[10px] border bg-white p-4 sm:p-5'
      >
        <Button
          variant='ghost'
          size='icon'
          aria-label='Закрыть'
          onClick={close}
          className='absolute top-2 right-2 text-muted-foreground'
        >
          <X className='size-5' />
        </Button>
        {isLoading || isError || !member ? (
          <p role='status' className='py-2 pr-8 text-sm text-muted-foreground'>
            {isLoading ? 'Загрузка…' : 'Не удалось загрузить данные участника'}
          </p>
        ) : (
          <>
            <header className='flex items-center gap-3 pr-7 sm:gap-4'>
              <img
                alt=''
                src={member.member_photo || member.photo_preview || defaultImage}
                className='size-16 shrink-0 rounded-lg bg-background object-cover sm:size-20'
              />
              <h2 className='font-display text-[15px] leading-snug font-bold [overflow-wrap:anywhere] sm:text-[17px]'>
                {member.fio}
              </h2>
            </header>
            {member.about_me?.trim() && (
              <p className='mt-4 border-t pt-4 text-[15px] leading-[22px] whitespace-pre-wrap text-muted-foreground [overflow-wrap:anywhere]'>
                {member.about_me}
              </p>
            )}
          </>
        )}
      </section>
    </Popover>
  )
}
