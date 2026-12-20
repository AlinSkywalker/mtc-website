import { useState } from 'react'
import { Plus } from 'lucide-react'
import { useFetchApplicationList } from '../queries/application'
import { ApplicationCard } from '../components/publicEvent/ApplicationCard'
import {
  ApplicationEditor,
  type ApplicationSelection,
} from '../components/publicEvent/ApplicationEditor'
import { Badge } from '../components/publicEvent/Badge'
import { Status } from '../components/publicEvent/Status'
import { Button } from '../components/ui/button'
import { pluralizeWord } from '../utils/pluralizeWord'

export function PublicEventApplications() {
  const query = useFetchApplicationList()
  const [selection, setSelection] = useState<ApplicationSelection>()
  const items = query.data ?? []
  const pending = items.filter((item) => !item.accepted).length

  return (
    <main className='club min-h-[calc(100svh-57px)] bg-background md:min-h-[calc(100svh-65px)]'>
      <div className='mx-auto grid max-w-[1168px] gap-4 px-4 pt-7 pb-9 md:gap-6 md:px-6 md:pt-12 md:pb-[50px]'>
        <header className='grid gap-2.5 md:gap-3'>
          <h1 className='font-display text-[min(6.42vw,25px)] leading-8 font-bold uppercase md:text-[38px] md:leading-[46px]'>
            Заявки на мероприятия
          </h1>
          <div className='flex flex-wrap items-center gap-2'>
            {query.data && (
              <>
                <Badge>
                  {items.length} {pluralizeWord(items.length, ['заявка', 'заявки', 'заявок'])}
                </Badge>
                <Badge tone='soft'>
                  {pending} {pluralizeWord(pending, ['новая', 'новые', 'новых'])}
                </Badge>
              </>
            )}
            <Button
              type='button'
              className='h-11 w-full sm:ml-auto sm:w-auto'
              onClick={() => setSelection({ kind: 'create' })}
            >
              <Plus aria-hidden /> Добавить заявку
            </Button>
          </div>
        </header>
        {query.isError || !items.length ? (
          <Status
            loading={query.isLoading}
            error={query.isError}
            empty='Заявок пока нет'
            subject='заявки на мероприятия'
            retry={() => void query.refetch()}
          />
        ) : (
          <ul className='grid items-start gap-3 md:grid-cols-2 md:gap-4'>
            {items.map((item) => (
              <ApplicationCard key={item.id} item={item} onSelect={setSelection} />
            ))}
          </ul>
        )}
      </div>
      {selection && (
        <ApplicationEditor selection={selection} onClose={() => setSelection(undefined)} />
      )}
    </main>
  )
}
