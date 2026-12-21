import { notifyRequestError } from '../../utils/asyncAction'
import React, { useState } from 'react'
import { useFetchEventMemberList } from '../../queries/event'
import {
  Card,
  CircularProgress,
  Container,
  Grid,
  Link,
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
import ErrorIcon from '@mui/icons-material/Error'
import IconButtonMui from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import { red } from '@mui/material/colors'
import { format, parseISO } from 'date-fns'
import { useIsAdmin } from '../../hooks/useIsAdmin'
import { useNavigate } from 'react-router-dom'
import AddIcon from '@mui/icons-material/Add'
import MoreVertIcon from '@mui/icons-material/MoreVert'
import DeleteIcon from '@mui/icons-material/Delete'
import EditIcon from '@mui/icons-material/Edit'
import apiClient from '../../api/api'
import { useQueryClient } from '@tanstack/react-query'
import { useSnackbar } from 'notistack'
import { EventMemberDialog } from './dialogs/EventMemberDialog'
import type { EventMemberItem } from '../../types/api'

export const MobileEventMembersTab: React.FC<{ eventId: number | string | undefined }> = ({
  eventId,
}) => {
  const numericEventId = eventId ? Number(eventId) : undefined
  const { isLoading, data } = useFetchEventMemberList(numericEventId ?? 0)
  const isAdmin = useIsAdmin()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { enqueueSnackbar } = useSnackbar()

  const [expandedItemId, setExpandedItemId] = useState<number | ''>('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<EventMemberItem | null>(null)
  const [menuAnchorEl, setMenuAnchorEl] = useState<HTMLElement | null>(null)
  const [menuItem, setMenuItem] = useState<EventMemberItem | null>(null)
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)
  const [deleteItemId, setDeleteItemId] = useState<number | null>(null)

  const renderAlerts = (value: string[] | undefined) => {
    const alerts = value ?? []
    if (alerts.length !== 0) {
      const tooltipText = alerts.join(';\r\n')
      return (
        <Tooltip title={<span style={{ whiteSpace: 'pre-line' }}>{tooltipText}</span>}>
          <IconButtonMui sx={{ color: red[500], mr: 0.5 }}>
            <ErrorIcon />
          </IconButtonMui>
        </Tooltip>
      )
    } else {
      return null
    }
  }

  const handleClickName = (id: number) => () => {
    void navigate(`/crm/member/${id}`)
  }

  const handleDeleteClick = (id: number) => () => {
    setMenuAnchorEl(null)
    setDeleteItemId(id)
    setDeleteConfirmOpen(true)
  }

  const handleDeleteConfirm = () => {
    setDeleteConfirmOpen(false)
    const id = deleteItemId
    if (!id) return
    apiClient
      .delete(`/api/eventList/${numericEventId}/member/${id}`)
      .then(async () => {
        await queryClient.invalidateQueries({ queryKey: ['event', numericEventId, 'member'] })
        enqueueSnackbar('Участник удален', { variant: 'success' })
      })
      .catch(notifyRequestError)
  }

  const handleDeleteCancel = () => {
    setDeleteConfirmOpen(false)
    setDeleteItemId(null)
  }

  const handleEdit = (item: EventMemberItem) => (event: React.MouseEvent<HTMLElement>) => {
    event.stopPropagation()
    setMenuAnchorEl(null)
    setEditingItem(item)
    setDialogOpen(true)
  }

  const handleOpenMenu = (event: React.MouseEvent<HTMLElement>, item: EventMemberItem) => {
    event.stopPropagation()
    setMenuItem(item)
    setMenuAnchorEl(event.currentTarget)
  }

  const handleCloseMenu = () => {
    setMenuAnchorEl(null)
    setMenuItem(null)
  }

  const getBoolText = (value: string | number | undefined) => {
    return value ? 'Да' : 'Нет'
  }

  const renderMemberItem = (memberItem: EventMemberItem) => {
    const memberStart = format(parseISO(memberItem.eventmemb_dates || ''), 'dd.MM.yyyy')
    const memberFinish = format(parseISO(memberItem.eventmemb_datef || ''), 'dd.MM.yyyy')
    const isExpanded = memberItem.id === expandedItemId

    const memberFio = (
      <Typography variant='h5' sx={{ fontSize: '19px' }}>
        {isAdmin && renderAlerts((memberItem as unknown as { alerts?: string[] }).alerts)}
        {memberItem.fio}
      </Typography>
    )

    return (
      <Card
        sx={{ margin: '12px 0', padding: 1.5, position: 'relative' }}
        onClick={() => setExpandedItemId(isExpanded ? '' : memberItem.id)}
        key={memberItem.id}
      >
        {isAdmin && (
          <IconButton
            size='small'
            onClick={(e) => handleOpenMenu(e, memberItem)}
            sx={{ position: 'absolute', top: 8, right: 8 }}
          >
            <MoreVertIcon />
          </IconButton>
        )}
        {isAdmin ? (
          <Link onClick={handleClickName(memberItem.eventmemb_memb ?? 0)}>{memberFio}</Link>
        ) : (
          memberFio
        )}

        <Typography>
          {memberItem.eventmemb_role} (Разряд: {(memberItem as unknown as { ball?: number }).ball})
        </Typography>
        <Typography>
          {memberStart} - {memberFinish}
        </Typography>
        {isExpanded && isAdmin && (
          <>
            <Typography>
              <b>Оплата:</b> {memberItem.eventmemb_pred}
            </Typography>
            <Typography>
              <b>Страховка:</b> {getBoolText(memberItem.eventmemb_nstrah)}
            </Typography>
            <Typography>
              <b>Справка:</b> {getBoolText(memberItem.eventmemb_nmed)}
            </Typography>
            <Typography>
              <b>Email:</b> {(memberItem as unknown as { memb_email?: string }).memb_email}
            </Typography>
            <Typography>
              <b>Телефон:</b> {(memberItem as unknown as { tel_1?: string }).tel_1}
            </Typography>
          </>
        )}
      </Card>
    )
  }

  if (!numericEventId) return null
  if (isLoading)
    return (
      <Container
        maxWidth={false}
        sx={{ height: '100vh', backgroundColor: { xs: '#fff', md: '#f4f4f4' } }}
      >
        <CircularProgress />
      </Container>
    )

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
        {isAdmin && (
          <Button variant='contained' startIcon={<AddIcon />} onClick={() => setDialogOpen(true)}>
            Добавить
          </Button>
        )}
      </Box>
      <Grid container sx={{ position: 'relative', minHeight: '100px', backgroundColor: '#fff' }}>
        <Grid size={12}>{data?.map(renderMemberItem)}</Grid>
      </Grid>

      <Menu
        anchorEl={menuAnchorEl}
        open={isAdmin && Boolean(menuAnchorEl)}
        onClose={handleCloseMenu}
      >
        {menuItem && (
          <>
            <MenuItem onClick={handleEdit(menuItem)}>
              <ListItemIcon>
                <EditIcon fontSize='small' />
              </ListItemIcon>
              <ListItemText>Редактировать</ListItemText>
            </MenuItem>
            <MenuItem onClick={handleDeleteClick(menuItem.id ?? 0)}>
              <ListItemIcon>
                <DeleteIcon fontSize='small' />
              </ListItemIcon>
              <ListItemText>Удалить</ListItemText>
            </MenuItem>
          </>
        )}
      </Menu>

      <EventMemberDialog
        eventId={numericEventId}
        open={isAdmin && dialogOpen}
        onClose={() => {
          setDialogOpen(false)
          setEditingItem(null)
        }}
        editingItem={editingItem}
      />

      <Dialog open={isAdmin && deleteConfirmOpen} onClose={handleDeleteCancel}>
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
