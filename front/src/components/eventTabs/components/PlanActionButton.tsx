import IconButton, { type IconButtonProps } from '@mui/material/IconButton'

export function PlanActionButton({
  children,
  ...props
}: Pick<IconButtonProps, 'aria-label' | 'children' | 'color' | 'disabled' | 'onClick' | 'title'>) {
  return (
    <IconButton
      {...props}
      size='small'
      sx={{
        width: { xs: 40, sm: 32 },
        height: { xs: 40, sm: 32 },
        flexShrink: 0,
        padding: 0,
        borderRadius: 1,
        bgcolor: 'action.hover',
        '&:hover': { bgcolor: 'action.selected' },
        '& .MuiSvgIcon-root': { fontSize: 18 },
      }}
    >
      {children}
    </IconButton>
  )
}
