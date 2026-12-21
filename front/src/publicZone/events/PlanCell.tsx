import Tooltip from '@mui/material/Tooltip'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import { Check } from 'lucide-react'
import type { DepartPlanItem } from '../../types/api'
import { DeletePlanButton } from '../../components/eventTabs/components/DeletePlanButton'
import { PlanActionButton } from '../../components/eventTabs/components/PlanActionButton'
import { planResultState } from '../../components/eventTabs/dialogs/PlanResultDialog'
import { isPlanEditable } from '../../utils/isPlanEditable'
import { ApprovePlan } from './ApprovePlan'

export type Selection = { departmentId: number } & (
  | { kind: 'edit'; date: string; plan?: DepartPlanItem }
  | { kind: 'result'; plan: DepartPlanItem }
)

export function PlanCell({
  plans = [],
  eventId,
  departmentId,
  date,
  departmentActive,
  canApprove,
  canManage,
  select,
}: {
  plans?: DepartPlanItem[]
  eventId: number
  departmentId: number
  date: string
  departmentActive: boolean
  canApprove: boolean
  canManage: boolean
  select: (value: Selection) => void
}) {
  const canAdd = canManage && departmentActive
  return (
    <div className='grid min-w-0 gap-1.5'>
      {plans.map((plan) => {
        const tone =
          plan.type === 'Восхождение'
            ? 'bg-[#b7410c] text-white'
            : ['Заезд', 'Отъезд', 'Выезд'].includes(plan.type ?? '')
              ? 'bg-secondary text-white'
              : 'bg-[#fff0e6] text-[#a33e16]'
        const details = [
          plan.mount_name,
          plan.rout_name,
          plan.rout_comp,
          plan.laba_name,
          plan.place,
        ]
          .filter(Boolean)
          .join(' · ')
        const isAscent = plan.type === 'Восхождение'
        const showApproved = isAscent && plan.approved_st === 1
        const showApprove =
          isAscent && canApprove && plan.accepted === 'Зачтено' && plan.approved_st === 0
        const result = canManage ? planResultState(plan) : 'hidden'
        return (
          <div
            key={plan.id}
            className='flex min-w-0 flex-col gap-1 rounded-md border border-[#e1e8ee] bg-[#f6f8fa] p-[7px]'
          >
            <div className='flex items-center justify-between gap-1'>
              <span
                className={`rounded px-[5px] py-0.5 text-[11px] leading-4 font-semibold ${tone}`}
              >
                {plan.type}
              </span>
              {canManage && isPlanEditable(plan) && (
                <div className='flex shrink-0 items-center gap-1'>
                  <PlanActionButton
                    title='Редактировать'
                    aria-label={`Редактировать: ${plan.type}`}
                    onClick={() => select({ kind: 'edit', departmentId, date, plan })}
                  >
                    <EditOutlinedIcon />
                  </PlanActionButton>
                  <DeletePlanButton eventId={eventId} departmentId={departmentId} plan={plan} />
                </div>
              )}
            </div>
            {details && <p className='text-[13px] leading-[18px]'>{details}</p>}
            {plan.comment && (
              <p className='text-[11px] leading-[15px] whitespace-pre-wrap text-muted-foreground'>
                {plan.comment}
              </p>
            )}
            {(showApproved || showApprove || result !== 'hidden') && (
              <div className='flex flex-wrap gap-1.5 pt-[3px] text-xs leading-[18px] font-semibold'>
                {showApproved && (
                  <Tooltip title='Подтверждено СТ' arrow>
                    <span
                      tabIndex={0}
                      className='inline-flex min-h-7 items-center px-1.5 text-[#166447]'
                    >
                      <Check aria-hidden className='size-4' />
                    </span>
                  </Tooltip>
                )}
                {showApprove && (
                  <ApprovePlan eventId={eventId} departmentId={departmentId} plan={plan} />
                )}
                {result !== 'hidden' && (
                  <button
                    type='button'
                    className='min-h-7 rounded-[5px] border bg-white px-[5px] py-1 enabled:hover:bg-accent disabled:cursor-default disabled:opacity-50'
                    disabled={result === 'disabled'}
                    onClick={() => select({ kind: 'result', departmentId, plan })}
                  >
                    Результат
                  </button>
                )}
              </div>
            )}
          </div>
        )
      })}
      {canAdd && (
        <button
          type='button'
          className='min-h-[30px] rounded-[5px] border bg-white px-1.5 py-[5px] text-xs font-semibold text-[#a33e16] hover:bg-[#fff0e6]'
          onClick={() => select({ kind: 'edit', departmentId, date })}
        >
          + Добавить план
        </button>
      )}
      {!plans.length && !canAdd && <span className='text-muted-foreground'>—</span>}
    </div>
  )
}
