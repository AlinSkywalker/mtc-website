import type { DepartPlanItem } from '../types/api'

export function isPlanEditable(plan: Partial<Pick<DepartPlanItem, 'accepted' | 'approved_st'>>) {
  return plan.accepted !== 'Зачтено' && plan.approved_st !== 1
}
