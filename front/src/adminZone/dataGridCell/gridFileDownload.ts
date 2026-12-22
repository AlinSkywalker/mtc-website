import type { GridRowId, GridColDef } from '@mui/x-data-grid'
import apiClient from '../../api/api'

export interface FileColumnDef extends Omit<GridColDef, 'field' | 'valueGetter'> {
  downloadApiPath: string
  filePathField: string
  fileNameField: string
  fileCol: string
}

export const handleDownloadFile =
  (id: GridRowId, downloadApiPath: string, filePathField: string, fileNameField: string) =>
  async () => {
    const downloadPath = `${downloadApiPath}/${id}?filePathField=${filePathField}&fileNameField=${fileNameField}`
    const { data, headers } = await apiClient.get<Blob>(downloadPath, { responseType: 'blob' })
    const disposition: unknown = headers['content-disposition']
    const filename = typeof disposition === 'string' ? disposition : ''
    const encoded = /filename\*=UTF-8''([^;]+)/i.exec(filename)?.[1]
    const plain = /filename="?([^";]+)"?/i.exec(filename)?.[1]
    const link = document.createElement('a')
    link.download = encoded ? decodeURIComponent(encoded) : (plain ?? 'Файл')
    link.href = URL.createObjectURL(data)
    document.body.appendChild(link)
    try {
      link.click()
    } finally {
      link.remove()
      setTimeout(() => URL.revokeObjectURL(link.href), 0)
    }
  }
