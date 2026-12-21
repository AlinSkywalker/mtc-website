import { useId, useState } from 'react'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import { useDeleteDepartmentPlan } from '../../../queries/eventDepartment'
import type { DepartPlanItem } from '../../../types/api'
import { PlanActionButton } from './PlanActionButton'

export function DeletePlanButton({
  eventId,
  departmentId,
  plan,
}: {
  eventId: number
  departmentId: number
  plan: DepartPlanItem
}) {
  const [open, setOpen] = useState(false)
  const titleId = useId()
  const deletion = useDeleteDepartmentPlan()

  return (
    <>
      <PlanActionButton
        color='error'
        disabled={deletion.isPending}
        aria-label={`Удалить план: ${plan.type}`}
        title='Удалить план'
        onClick={() => {
          deletion.reset()
          setOpen(true)
        }}
      >
        <DeleteOutlineIcon />
      </PlanActionButton>
      {open && (
        <Dialog
          open
          maxWidth='xs'
          aria-labelledby={titleId}
          onClose={deletion.isPending ? undefined : () => setOpen(false)}
        >
          <DialogTitle id={titleId}>Удалить план?</DialogTitle>
          <DialogContent dividers>
            <p>{plan.type}</p>
            {deletion.error && <p role='alert'>{deletion.error.message}</p>}
          </DialogContent>
          <DialogActions>
            <Button autoFocus disabled={deletion.isPending} onClick={() => setOpen(false)}>
              Отмена
            </Button>
            <Button
              color='error'
              disabled={deletion.isPending}
              onClick={() =>
                deletion.mutate(
                  { eventId, departmentId, planId: plan.id },
                  {
                    onSuccess: () => setOpen(false),
                  },
                )
              }
            >
              {deletion.isPending ? 'Удаляем…' : 'Удалить'}
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </>
  )
}
