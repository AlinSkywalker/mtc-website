import type { ReactNode } from 'react'
import { Alert, Button, CircularProgress, List, ListItem, ListItemText } from '@mui/material'
import { enqueueSnackbar } from 'notistack'
import apiClient from '../../api/api'
import { useFetchEventFileList } from '../../queries/event'
import type { EventFileItem } from '../../types/api'

export function ReadList<T extends { id: number }>({
  query,
  render,
}: {
  query: { data?: T[]; isLoading: boolean; isError: boolean }
  render: (item: T) => ReactNode
}) {
  if (query.isLoading) return <CircularProgress />
  if (query.isError) return <Alert severity='error'>Не удалось загрузить данные</Alert>
  if (!query.data?.length) return <Alert severity='info'>Данных пока нет</Alert>
  return (
    <List>
      {query.data.map((item) => (
        <ListItem key={item.id} divider>
          {render(item)}
        </ListItem>
      ))}
    </List>
  )
}

export function Files({ id }: { id: number }) {
  const query = useFetchEventFileList(id)
  async function download(file: EventFileItem) {
    try {
      const { data } = await apiClient.get<Blob>(`/api/eventList/${id}/files/${file.id}`, {
        responseType: 'blob',
      })
      const link = document.createElement('a')
      link.href = URL.createObjectURL(data)
      link.download = file.file_name || 'Файл'
      link.click()
      setTimeout(() => URL.revokeObjectURL(link.href), 1000)
    } catch {
      enqueueSnackbar('Не удалось скачать файл', { variant: 'error' })
    }
  }
  return (
    <ReadList
      query={query}
      render={(file) => (
        <ListItemText
          primary={<Button onClick={() => download(file)}>{file.file_name}</Button>}
          secondary={file.file_desc}
        />
      )}
    />
  )
}
