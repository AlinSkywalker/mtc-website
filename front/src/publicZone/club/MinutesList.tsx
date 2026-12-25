import { useRef } from 'react'
import { useSnackbar } from 'notistack'
import { useIsAdmin } from '../../hooks/useIsAdmin'
import {
  useFetchMinutesOfMeetings,
  useUploadMinutesOfMeeting,
} from '../../queries/minutesOfMeetings'
import { ClubPage } from './ClubPage'
import { FileCard } from './FileCard'

export function MinutesList() {
  const query = useFetchMinutesOfMeetings()
  const upload = useUploadMinutesOfMeeting()
  const isAdmin = useIsAdmin()
  const inputRef = useRef<HTMLInputElement>(null)
  const { enqueueSnackbar } = useSnackbar()

  function uploadFile(file: File) {
    upload.mutate(file, {
      onSuccess: () => enqueueSnackbar('Протокол загружен', { variant: 'success' }),
      onError: () => enqueueSnackbar('Не удалось загрузить протокол', { variant: 'error' }),
    })
  }

  return (
    <ClubPage
      documents
      title='Протоколы собраний'
      subtitle='Документы по итогам собраний клуба'
      query={query}
      empty='Протоколов пока нет'
      action={
        isAdmin && (
          <>
            <button
              type='button'
              disabled={upload.isPending}
              onClick={() => inputRef.current?.click()}
              className='h-11 shrink-0 rounded-md bg-[#a33e16] px-3.5 text-sm font-semibold text-white transition-colors enabled:hover:bg-[#873312] disabled:cursor-wait disabled:opacity-60'
            >
              {upload.isPending ? 'Загрузка…' : 'Загрузить новый файл'}
            </button>
            <input
              ref={inputRef}
              type='file'
              hidden
              disabled={upload.isPending}
              onChange={({ currentTarget }) => {
                const file = currentTarget.files?.[0]
                currentTarget.value = ''
                if (file) uploadFile(file)
              }}
            />
          </>
        )
      }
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
