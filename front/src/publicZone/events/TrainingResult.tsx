import { handleAsync } from '../../utils/asyncAction'
import { useState } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import * as Menu from '@radix-ui/react-dropdown-menu'
import { Check, ChevronDown } from 'lucide-react'
import type { EventDepartPlanLabaAscentItem, LaboratoryRouteItem } from '../../types/api'
import { Field } from '../../components/forms/Field'
import { type FormProps, useSaveResult } from './planResultForm'
import { Frame } from './PlanResultFrame'

export function TrainingResult({
  routes,
  saved,
  ...props
}: FormProps & { routes: LaboratoryRouteItem[]; saved: EventDepartPlanLabaAscentItem[] }) {
  const save = useSaveResult(props)
  const [active, setActive] = useState(0)
  const [formElement, setFormElement] = useState<HTMLFormElement | null>(null)
  const { register, handleSubmit, control } = useForm({
    defaultValues: {
      results: props.members.map((member) =>
        routes.map((route) => {
          const entry = saved.find(
            (item) => item.ascent_member === member.id && item.laba_route === route.id,
          )
          return {
            done: !!entry,
            ascent_member: member.id,
            laba_route: route.id,
            ascent_belay: entry?.ascent_belay || 'Уверенно',
            ascent_type: entry?.ascent_type || 'Онсайт',
          }
        }),
      ),
    },
  })
  const results = useWatch({ control, name: 'results' })
  const canSave = !save.isPending && results.some((rows) => rows.some((row) => row.done))
  const submit = (accept: boolean) =>
    handleSubmit(({ results }) => {
      const data = results
        .flat()
        .filter((row) => row.done)
        .map(({ done, ...row }) => row)
      if (data.length) save.mutate({ data, accept })
    })
  return (
    <Frame
      {...props}
      busy={save.isPending}
      error={save.isError}
      actions={
        <>
          <button type='button' disabled={!canSave} onClick={handleAsync(submit(false))}>
            Сохранить
          </button>
          <button
            type='submit'
            form='training-result'
            disabled={!canSave}
            className='max-sm:basis-full!'
          >
            {save.isPending ? 'Сохранение…' : 'Сохранить и зачесть'}
          </button>
        </>
      }
    >
      <form
        ref={setFormElement}
        id='training-result'
        onSubmit={handleAsync(submit(true))}
        className='grid gap-4'
      >
        <Field name='result-member' label='Участник'>
          <select
            className='reg-input reg-icon-input'
            id='result-member'
            value={active}
            disabled={save.isPending}
            onChange={(e) => setActive(Number(e.target.value))}
          >
            {props.members.map((member, i) => (
              <option key={member.id} value={i}>
                {member.name} · {results[i].filter((row) => row.done).length} из {routes.length}
              </option>
            ))}
          </select>
        </Field>
        <section>
          <h3>Пройденные трассы</h3>
          <div className='grid gap-2' key={props.members[active].id}>
            {routes.map((route, i) => (
              <div
                key={route.id}
                className='grid items-center gap-2 rounded-lg border border-solid border-[#d1d9df] bg-[#f6f8fa] px-3 py-2 sm:grid-cols-[1fr_168px]'
              >
                <label className='flex min-h-9 cursor-pointer items-center gap-2.5'>
                  <input
                    className='reg-check'
                    type='checkbox'
                    disabled={save.isPending}
                    {...register(`results.${active}.${i}.done`)}
                  />
                  <span className='flex-1 font-medium [overflow-wrap:anywhere]'>
                    {route.labatr_name}
                  </span>
                  {route.labatr_sl && (
                    <span className='rounded bg-[#e4eaef] px-1.5 py-0.5 text-xs font-semibold'>
                      {route.labatr_sl}
                    </span>
                  )}
                </label>
                <Controller
                  control={control}
                  name={`results.${active}.${i}.ascent_belay`}
                  render={({ field }) => (
                    <Menu.Root modal={false}>
                      <Menu.Trigger
                        ref={field.ref}
                        aria-label={`Оценка: ${route.labatr_name}, ${field.value}`}
                        disabled={save.isPending || !results[active][i].done}
                        className='reg-input flex items-center justify-between disabled:opacity-50 data-[state=open]:outline-2 data-[state=open]:outline-[#ac4100]'
                      >
                        {field.value}
                        <ChevronDown aria-hidden className='size-4 text-muted-foreground' />
                      </Menu.Trigger>
                      <Menu.Content
                        align='start'
                        sideOffset={4}
                        collisionBoundary={formElement?.parentElement ?? []}
                        collisionPadding={8}
                        hideWhenDetached
                        className='z-10 max-h-[var(--radix-dropdown-menu-content-available-height)] w-[var(--radix-dropdown-menu-trigger-width)] overflow-y-auto rounded-md border border-solid border-[#d1d9df] bg-white shadow-lg'
                      >
                        <Menu.RadioGroup value={field.value} onValueChange={field.onChange}>
                          {['Уверенно', 'Не уверенно'].map((mark) => (
                            <Menu.RadioItem
                              key={mark}
                              value={mark}
                              className='flex min-h-11 cursor-pointer items-center justify-between px-3 outline-none data-highlighted:bg-[#edf2f5] data-[state=checked]:text-[#a33e16]'
                            >
                              {mark}
                              <Menu.ItemIndicator>
                                <Check size={16} />
                              </Menu.ItemIndicator>
                            </Menu.RadioItem>
                          ))}
                        </Menu.RadioGroup>
                      </Menu.Content>
                    </Menu.Root>
                  )}
                />
              </div>
            ))}
          </div>
        </section>
      </form>
    </Frame>
  )
}
