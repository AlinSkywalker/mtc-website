import { useState } from 'react'
import { Status } from '../components/publicEvent/Status'
import { useFetchMembershipApplicationList } from '../queries/membershipApplication'
import { pluralizeWord } from '../utils/pluralizeWord'
import { badge, orange, action } from '../components/membership/membershipApplicationStyles'
import { ApplicationCard } from '../components/membership/MembershipApplicationCard'

export function PublicMembershipApplications() {
  const { data = [], isLoading, isError } = useFetchMembershipApplicationList()
  const [showAccepted, setShowAccepted] = useState(false)
  const accepted = data.filter((item) => item.status === 'Принято').length
  const visible = data.filter(
    (item) => item.status === 'Новая' || (showAccepted && item.status === 'Принято'),
  )
  const fresh = data.filter((item) => item.status === 'Новая').length
  return (
    <main className='club min-h-[calc(100svh-57px)] bg-background md:min-h-[calc(100svh-65px)]'>
      <div className='mx-auto grid max-w-[1168px] gap-4 px-4 pt-7 pb-9 md:gap-6 md:px-6 md:pt-12 md:pb-[50px]'>
        <header className='grid gap-2.5 md:gap-3'>
          <h1 className='font-display text-[min(6.42vw,25px)] leading-8 font-bold uppercase md:text-[38px] md:leading-[46px]'>
            Заявки <span className='block md:inline'>на вступление</span> в клуб
          </h1>
          {!isLoading && !isError && (
            <div className='flex flex-wrap items-center gap-2'>
              <span className={badge + ' bg-[#eaf0f5] text-muted-foreground'}>
                {data.length} {pluralizeWord(data.length, ['заявка', 'заявки', 'заявок'])}
              </span>
              <span className={orange}>
                {fresh} {pluralizeWord(fresh, ['новая', 'новые', 'новых'])}
              </span>
              {accepted > 0 && (
                <button
                  type='button'
                  className={action + ' border border-[#d1d9df] bg-white text-[#a33e16] md:ml-auto'}
                  onClick={() => setShowAccepted((current) => !current)}
                >
                  {showAccepted ? 'Скрыть принятые' : 'Показать принятые'} ({accepted})
                </button>
              )}
            </div>
          )}
        </header>
        {isError || !visible.length ? (
          <Status loading={isLoading} error={isError} empty='Новых заявок пока нет' />
        ) : (
          <ul className='grid items-start gap-3 md:grid-cols-2 md:gap-4'>
            {visible.map((item) => (
              <ApplicationCard key={item.id} item={item} />
            ))}
          </ul>
        )}
      </div>
    </main>
  )
}
