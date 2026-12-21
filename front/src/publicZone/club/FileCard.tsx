import { handleAsync } from '../../utils/asyncAction'
import { useState } from 'react'
import { useSnackbar } from 'notistack'
import apiClient from '../../api/api'
import downloadIcon from '../../assets/download.svg'
import { panel } from '../../components/publicEvent/shared'

const formats: Record<string, string> = {
  PDF: 'PDF-документ',
  XLS: 'Таблица Excel',
  XLSX: 'Таблица Excel',
  DOC: 'Документ Word',
  DOCX: 'Документ Word',
  PPT: 'Презентация PowerPoint',
  PPTX: 'Презентация PowerPoint',
  JPG: 'Изображение',
  JPEG: 'Изображение',
  PNG: 'Изображение',
  ZIP: 'Архив',
  RAR: 'Архив',
  TXT: 'Текстовый документ',
}

export function FileCard({
  path,
  file,
  layout = 'event',
}: {
  path: string
  file: { file_name?: string; file_desc?: string }
  layout?: 'event' | 'document'
}) {
  const documentLayout = layout === 'document'
  const { enqueueSnackbar } = useSnackbar()
  const [pending, setPending] = useState(false)
  const name = file.file_name || 'Файл'
  const ext = name.match(/\.([a-z0-9]+)$/i)?.[1].toUpperCase()
  const type = ext ? formats[ext] || 'Файл ' + ext : 'Файл'
  async function download() {
    setPending(true)
    try {
      const { data } = await apiClient.get<Blob>(path, {
        responseType: 'blob',
      })
      const link = document.createElement('a')
      link.href = URL.createObjectURL(data)
      link.download = name
      link.click()
      setTimeout(() => URL.revokeObjectURL(link.href), 1000)
    } catch {
      enqueueSnackbar('Не удалось скачать файл', { variant: 'error' })
    } finally {
      setPending(false)
    }
  }
  return (
    <li
      className={
        documentLayout
          ? `${panel} flex flex-col gap-3.5 p-4 md:flex-row md:items-center md:gap-6 md:p-5`
          : `${panel} flex min-w-0 items-center gap-2.5 px-3 py-[13px] md:flex-col md:items-stretch md:justify-between md:gap-3 md:p-4`
      }
    >
      <div className='flex min-w-0 flex-1 items-center gap-2.5 md:gap-3'>
        <span
          className={
            documentLayout
              ? 'grid size-12 shrink-0 place-items-center rounded-[7px] bg-[#fff1e5] text-[11px] font-semibold text-muted-foreground'
              : 'grid h-[42px] min-w-[41px] shrink-0 place-items-center rounded-[7px] bg-[#fff1e5] px-0.5 text-xs leading-[18px] font-semibold text-[#963b00] md:h-12 md:min-w-12'
          }
        >
          {ext && ext.length <= 5 ? ext : 'ФАЙЛ'}
        </span>
        <div className='min-w-0 [overflow-wrap:anywhere]'>
          <h3
            className={
              documentLayout
                ? 'text-base leading-[22px] font-semibold md:text-lg md:leading-6'
                : 'text-[15px] leading-[22px] font-semibold md:text-[17px]'
            }
          >
            {name}
          </h3>
          <p className='mt-0.5 text-[13px] leading-[18px] text-muted-foreground'>{type}</p>
          {file.file_desc?.trim() && file.file_desc.trim() !== type && (
            <p className='mt-1 whitespace-pre-line text-[13px] leading-[18px] text-muted-foreground'>
              {file.file_desc}
            </p>
          )}
        </div>
      </div>
      <button
        type='button'
        aria-label={`Скачать ${name}`}
        aria-busy={pending}
        disabled={pending}
        onClick={handleAsync(download)}
        className={`flex h-11 shrink-0 items-center justify-center gap-[7px] rounded-md bg-[#eaf0f5] px-2.5 text-sm font-semibold hover:bg-accent disabled:cursor-wait disabled:opacity-60 md:h-10 md:px-3.5 ${documentLayout ? '' : 'md:self-end'}`}
      >
        <img src={downloadIcon} alt='' />
        Скачать
      </button>
    </li>
  )
}
