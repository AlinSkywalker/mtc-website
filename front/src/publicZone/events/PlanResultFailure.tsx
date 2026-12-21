import type { Props } from './planResultForm'
import { Frame } from './PlanResultFrame'

export function Failure({ retry, ...props }: Props & { retry: () => void }) {
  return (
    <Frame {...props}>
      <div role='alert'>
        Не удалось загрузить данные.{' '}
        <button type='button' className='underline' onClick={() => retry()}>
          Повторить
        </button>
      </div>
    </Frame>
  )
}
