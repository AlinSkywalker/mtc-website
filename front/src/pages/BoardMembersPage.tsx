import { useFetchBoardMembers } from '../queries/boardMembers'
import DefaultImage from '../assets/default_profile.jpg'
import { ClubPage } from '../publicZone/club/ClubPage'
import { Contacts } from '../publicZone/club/ClubContacts'
import { panel } from '../components/publicEvent/shared'

export function BoardMembersPage() {
  const query = useFetchBoardMembers()
  return (
    <ClubPage
      title='Члены правления'
      subtitle='Контакты членов правления ЦАП'
      query={query}
      empty='Список членов правления пока пуст'
    >
      {query.data?.map((member) => (
        <li key={member.id} className={`${panel} flex flex-col gap-3 p-4 md:p-5`}>
          <div className='flex items-center gap-3 border-b border-[#e4eaef] pb-3 md:gap-4'>
            <img
              className='size-16 shrink-0 rounded-md object-cover md:size-[76px]'
              alt=''
              src={member.photo_preview || DefaultImage}
            />
            <div className='min-w-0'>
              <p className='text-[13px] leading-[17px] text-muted-foreground md:text-sm md:leading-[19px]'>
                {member.position}
              </p>
              <h2 className='mt-1 text-[17px] leading-[22px] font-semibold md:text-xl md:leading-[26px]'>
                {member.fio || '—'}
              </h2>
            </div>
          </div>
          <Contacts phone={member.tel_1} email={member.memb_email} />
        </li>
      ))}
    </ClubPage>
  )
}
