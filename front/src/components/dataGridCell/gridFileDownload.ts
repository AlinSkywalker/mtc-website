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
    const response = await apiClient.get(downloadPath, {
      responseType: 'blob',
    })
    const url = window.URL.createObjectURL(new Blob([response.data]))
    let fileName = response.headers['content-disposition'].split("filename*=UTF-8''")[1]
    if (fileName) {
      fileName = decodeURIComponent(fileName)
    } else {
      fileName = response.headers['content-disposition'].split('filename=')[1]
    }
    fileName = fileName.replaceAll('"', '')
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', fileName)
    document.body.appendChild(link)
    link.click()
  }
