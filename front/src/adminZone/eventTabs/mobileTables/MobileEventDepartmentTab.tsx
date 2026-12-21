import { notifyRequestError } from '../../../utils/asyncAction'
import React, { useState } from 'react'
import {
  Card,
  CircularProgress,
  Container,
  Grid,
  Typography,
  Box,
  IconButton,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import MoreVertIcon from '@mui/icons-material/MoreVert'
import DeleteIcon from '@mui/icons-material/Delete'
import EditIcon from '@mui/icons-material/Edit'
import apiClient from '../../../api/api'
import { useQueryClient } from '@tanstack/react-query'
import { useSnackbar } from 'notistack'
import { EventDepartmentDialog } from '../dialogs/EventDepartmentDialog'
import { DepartmentItem } from '../../../types/api'

interface MobileEventDepartmentTabProps {
  isLoading: boolean
  data?: DepartmentItem[]
  readOnly?: boolean
  eventId: number | undefined | null
}

export const MobileEventDepartmentTab: React.FC<MobileEventDepartmentTabProps> = ({
  isLoading,
  data,
  readOnly = false,
  eventId,
}) => {
  const queryClient = useQueryClient()
  const { enqueueSnackbar } = useSnackbar()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<DepartmentItem | null>(null)
  const [menuAnchorEl, setMenuAnchorEl] = useState<null | HTMLElement>(null)
  const [menuItem, setMenuItem] = useState<DepartmentItem | null>(null)
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)
  const [deleteItemId, setDeleteItemId] = useState<number | null>(null)

  if (isLoading)
    return (
      <Container
        maxWidth={false}
        sx={{ height: '100vh', backgroundColor: { xs: '#fff', md: '#f4f4f4' } }}
      >
        <CircularProgress />
      </Container>
    )

  const handleDeleteClick = (id?: number) => () => {
    if (!id) return
    setMenuAnchorEl(null)
    setDeleteItemId(id)
    setDeleteConfirmOpen(true)
  }

  const handleDeleteConfirm = () => {
    setDeleteConfirmOpen(false)
    const id = deleteItemId
    if (id === null || !eventId) return
    apiClient
      .delete(`/api/eventList/${eventId}/department/${id}`)
      .then(async () => {
        await queryClient.invalidateQueries({ queryKey: ['event', eventId, 'department'] })
        enqueueSnackbar('Подразделение удалено', { variant: 'success' })
      })
      .catch(notifyRequestError)
  }

  const handleDeleteCancel = () => {
    setDeleteConfirmOpen(false)
    setDeleteItemId(null)
  }

  const handleEdit = (item?: DepartmentItem | null) => (event: React.MouseEvent) => {
    event.stopPropagation()
    if (!item) return
    setMenuAnchorEl(null)
    setEditingItem(item)
    setDialogOpen(true)
  }

  const handleOpenMenu = (event: React.MouseEvent<HTMLElement>, item: DepartmentItem) => {
    event.stopPropagation()
    setMenuItem(item)
    setMenuAnchorEl(event.currentTarget)
  }

  const handleCloseMenu = () => {
    setMenuAnchorEl(null)
    setMenuItem(null)
  }

  const renderItem = (item: DepartmentItem) => {
    const { depart_tip, depart_name, depart_dates, depart_datef, inst_fio, instructor_fio } = item
    const fio = (inst_fio ?? instructor_fio) as string | undefined

    return (
      <Card sx={{ margin: '12px 0', padding: 1.5, position: 'relative' }} key={item.id}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Box sx={{ flex: 1 }}>
            <Typography variant='h5' sx={{ fontSize: '19px' }}>
              {depart_tip} - {depart_name}
            </Typography>
            <Typography>
              <b>Старт:</b> {depart_dates}
            </Typography>
            <Typography>
              <b>Финиш:</b> {depart_datef}
            </Typography>
            {fio && (
              <Typography>
                <b>Инструктор:</b> {fio}
              </Typography>
            )}
          </Box>
          {!readOnly && (
            <IconButton size='small' onClick={(e) => handleOpenMenu(e, item)} sx={{ ml: 1 }}>
              <MoreVertIcon />
            </IconButton>
          )}
        </Box>
      </Card>
    )
  }

  return (
    <>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'flex-end',
          p: 1.5,
          backgroundColor: '#fff',
        }}
      >
        {!readOnly && (
          <Button variant='contained' startIcon={<AddIcon />} onClick={() => setDialogOpen(true)}>
            Добавить
          </Button>
        )}
      </Box>
      <Grid container sx={{ position: 'relative', minHeight: '100px', backgroundColor: '#fff' }}>
        <Grid size={12}>{data?.map(renderItem)}</Grid>
      </Grid>

      <Menu
        anchorEl={menuAnchorEl}
        open={!readOnly && Boolean(menuAnchorEl)}
        onClose={handleCloseMenu}
      >
        <MenuItem onClick={handleEdit(menuItem)}>
          <ListItemIcon>
            <EditIcon fontSize='small' />
          </ListItemIcon>
          <ListItemText>Редактировать</ListItemText>
        </MenuItem>
        <MenuItem onClick={handleDeleteClick(menuItem?.id)}>
          <ListItemIcon>
            <DeleteIcon fontSize='small' />
          </ListItemIcon>
          <ListItemText>Удалить</ListItemText>
        </MenuItem>
      </Menu>

      <EventDepartmentDialog
        eventId={eventId}
        open={!readOnly && dialogOpen}
        onClose={() => {
          setDialogOpen(false)
          setEditingItem(null)
        }}
        editingItem={editingItem}
      />

      <Dialog open={!readOnly && deleteConfirmOpen} onClose={handleDeleteCancel}>
        <DialogTitle>Вы уверены?</DialogTitle>
        <DialogContent>
          <Typography>Вы уверены, что хотите удалить запись?</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDeleteCancel}>Нет</Button>
          <Button onClick={handleDeleteConfirm} variant='contained' color='error'>
            Да
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}
