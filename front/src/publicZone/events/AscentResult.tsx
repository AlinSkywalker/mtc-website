import { handleAsync } from '../../utils/asyncAction'
import { useForm, useWatch } from 'react-hook-form'
import { Field } from '../../components/forms/Field'
import { dateLabel } from '../../components/publicEvent/shared'
import { type FormProps, useSaveResult } from './planResultForm'
import { Frame } from './PlanResultFrame'

export function AscentResult(props: FormProps) {
  const save = useSaveResult(props)
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: { start: '', finish: '', participants: props.members.map(() => true) },
  })
  const count = useWatch({ control, name: 'participants' }).filter(Boolean).length
  const submit = handleSubmit(({ participants, start, finish }) =>
    save.mutate({
      acceptedMember: props.members.filter((_, i) => participants[i]).map((m) => m.id),
      start: start ? dateLabel(start, 'yyyy-MM-dd HH:mm:ss') : null,
      finish: finish ? dateLabel(finish, 'yyyy-MM-dd HH:mm:ss') : null,
    }),
  )
  return (
    <Frame
      {...props}
      busy={save.isPending}
      error={save.isError}
      actions={
        <button type='submit' form='ascent-result' disabled={save.isPending}>
          {save.isPending ? 'Сохранение…' : count ? 'Зачесть' : 'Не зачесть'}
        </button>
      }
    >
      <form id='ascent-result' className='grid gap-4' onSubmit={handleAsync(submit)}>
        <div className='editor-row'>
          <Field name='ascent-start' label='Старт'>
            <input
              id='ascent-start'
              className='reg-input'
              type='datetime-local'
              disabled={save.isPending}
              {...register('start')}
            />
          </Field>
          <Field name='ascent-finish' label='На вершине' error={errors.finish?.message}>
            <input
              id='ascent-finish'
              className='reg-input'
              type='datetime-local'
              disabled={save.isPending}
              {...register('finish', {
                validate: (end, { start }) =>
                  !start || !end || start <= end || 'Укажите время не раньше старта',
              })}
            />
          </Field>
        </div>
        <section>
          <h3>
            Участники · {count} из {props.members.length}
          </h3>
          <div className='divide-y divide-[#e4eaef]'>
            {props.members.map((member, i) => (
              <label
                key={member.id}
                className='flex min-h-11 cursor-pointer items-center gap-3 py-2'
              >
                <input
                  type='checkbox'
                  className='reg-check'
                  disabled={save.isPending}
                  {...register(`participants.${i}`)}
                />
                {member.name}
              </label>
            ))}
          </div>
          {!count && (
            <div role='status' className='text-muted-foreground'>
              Восхождение не будет зачтено ни одному участнику.
            </div>
          )}
        </section>
      </form>
    </Frame>
  )
}
