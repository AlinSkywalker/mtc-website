import { useFetchMinutesOfMeetings } from '../../queries/minutesOfMeetings'
import { ClubPage } from './ClubPage'
import { FileCard } from './FileCard'

export function MinutesList() {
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
