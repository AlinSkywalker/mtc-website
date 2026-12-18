import { useFetchMinutesOfMeetings } from '../queries/minutesOfMeetings'
import { useAuth } from '../hooks/useAuth'
import { ClubPage } from '../components/ClubPage'
import { FileCard } from '../components/FileCard'

export function MinutesOfMeetingPage() {
  const { userInfo } = useAuth()
  return userInfo.isClubMember ? <MinutesList /> : null
}
function MinutesList() {
  const query = useFetchMinutesOfMeetings()
  return (
    <ClubPage
      documents
      title='Протоколы собраний'
      subtitle='Документы по итогам собраний клуба'
      query={query}
      empty='Протоколов пока нет'
    >
      {query.data?.map((file) => (
        <FileCard
          key={file.id}
          file={file}
          path={`/api/minutesOfMeetings/file/${file.id}`}
          layout='document'
        />
      ))}
    </ClubPage>
  )
}
