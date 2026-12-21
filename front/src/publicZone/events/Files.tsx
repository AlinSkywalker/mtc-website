import { useFetchEventFileList } from '../../queries/event'
import { Status } from '../../components/publicEvent/Status'
import { FileCard } from '../club/FileCard'

const plurals = new Intl.PluralRules('ru')

export function Files({ id }: { id: number }) {
  const { data, isLoading, isError, refetch } = useFetchEventFileList(id)
  const count = data?.length ?? 0
  const form = plurals.select(count)
  return (
    <section aria-labelledby='event-files-title'>
      <div className='mb-3.5 flex items-center justify-between gap-3'>
        <h2 id='event-files-title' className='text-[21px] leading-7 font-semibold md:text-[22px]'>
          Файлы мероприятия
        </h2>
        {!isLoading && !isError && (
          <span className='shrink-0 rounded-[5px] border bg-white px-[9px] py-1 text-[13px] leading-[18px] font-semibold text-muted-foreground'>
            {count} {form === 'one' ? 'файл' : form === 'few' ? 'файла' : 'файлов'}
          </span>
        )}
      </div>
      {data?.length ? (
        <ul className='grid gap-2 md:grid-cols-2 md:gap-3.5 lg:grid-cols-3'>
          {data.map((file) => (
            <FileCard key={file.id} path={`/api/eventList/${id}/files/${file.id}`} file={file} />
          ))}
        </ul>
      ) : (
        <Status
          loading={isLoading}
          error={isError}
          retry={() => void refetch()}
          subject='файлы'
          empty='Файлов пока нет'
        />
      )}
    </section>
  )
}
