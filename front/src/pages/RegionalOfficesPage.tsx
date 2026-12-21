import { useFetchRegionalOffices } from '../queries/regionalOffices'
import { ClubPage } from '../publicZone/club/ClubPage'
import { Contacts } from '../publicZone/club/ClubContacts'
import { panel } from '../components/publicEvent/shared'

export function RegionalOfficesPage() {
  const query = useFetchRegionalOffices()
  return (
    <ClubPage
      title='Региональные отделения'
      subtitle='Контакты руководителей региональных отделений'
      query={query}
      empty='Региональные отделения пока не указаны'
    >
      {query.data?.map((office) => (
        <li key={office.id} className={`${panel} flex flex-col gap-3.5 p-4 md:p-5`}>
          <div className='border-b border-[#e4eaef] pb-3.5'>
            <h2 className='text-[19px] leading-[25px] font-semibold md:text-[22px] md:leading-7'>
              {office.sub_name || '—'}
            </h2>
            <p className='mt-1.5 text-sm text-muted-foreground md:text-[15px] md:leading-[22px]'>
              Руководитель: {office.fio || '—'}
            </p>
          </div>
          <Contacts phone={office.tel_1} email={office.memb_email} />
        </li>
      ))}
    </ClubPage>
  )
}
