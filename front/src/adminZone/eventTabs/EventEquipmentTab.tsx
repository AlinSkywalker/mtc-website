import type {
  GridColDef,
  GridRenderEditCellParams,
  GridCellParams,
  GridRowModesModel,
} from '@mui/x-data-grid'
import { notifyRequestError } from '../../utils/asyncAction'
import { useEditableRows } from '../useEditableRows'
import React, { useCallback, useState } from 'react'
import { useFetchEventEquipmentList } from '../../queries/event'
import apiClient from '../../api/api'
import { useQueryClient } from '@tanstack/react-query'
import { EditableTable } from '../EditableTable'
import * as Yup from 'yup'
import { SelectEditInputCell } from '../dataGridCell/SelectEditInputCell'
import { Button, MenuItem, Select, IconButton, Tooltip } from '@mui/material'
import { useIsAdmin } from '../../hooks/useIsAdmin'
import { useFetchEquipmentTemplate, useFetchEquipmentTypeList } from '../../queries/equipment'
import InfoOutlineIcon from '@mui/icons-material/InfoOutline'
import { GridEditInputCell } from '@mui/x-data-grid'
import { MobileEventEquipmentTab } from './MobileEventEquipmentTab'
import { useIsMobile } from '../../hooks/useIsMobile'
import type { EventEquipmentItem } from '../../types/api'

interface EquipmentRow extends EventEquipmentItem {
  equip_name: string
  equip_desc?: string
  event_desc?: string
  [key: string]: unknown
}

const defaultItem = {
  type: '',
  equip_name: '',
  quantity: 1,
}

const validationSchema = Yup.object({
  equip_id: Yup.string().required('Поле обязательно для заполнения'),
  quantity: Yup.number().required('Поле обязательно для заполнения'),
  type: Yup.string().required('Поле обязательно для заполнения'),
})

export const EventEquipmentTab: React.FC<{ eventId: number | string | undefined }> = ({
  eventId,
}) => {
  const readOnly = !useIsAdmin()
  const isMobile = useIsMobile()
  const numericEventId = eventId ? Number(eventId) : undefined
  const queryClient = useQueryClient()
  const { isLoading, data } = useFetchEventEquipmentList(numericEventId ?? 0)

  const [rows, setRows] = useEditableRows<EquipmentRow>(data as EquipmentRow[] | undefined)
  const [rowModesModel, setRowModesModel] = useState<GridRowModesModel>({})

  const { data: templateData } = useFetchEquipmentTemplate()

  const handleSaveNewItem = (data: EquipmentRow) => {
    const { id, isNew, ...postedData } = data

    return apiClient.put(`/api/eventList/${numericEventId}/equipment`, postedData)
  }

  const handleDeleteItem = (id: unknown) => () => {
    apiClient
      .delete(`/api/eventList/${numericEventId}/equipment/${id}`)
      .then(() =>
        queryClient.invalidateQueries({ queryKey: ['event', numericEventId, 'equipment'] }),
      )
      .catch(notifyRequestError)
  }

  const handleSaveEditedItem = useCallback(
    (data: EquipmentRow) => {
      const { id, isNew, ...postedData } = data

      return apiClient.post(`/api/eventList/${numericEventId}/equipment/${id}`, postedData)
    },
    [numericEventId],
  )

  const renderSelectEditCell = (params: GridCellParams<EquipmentRow, unknown>) => {
    const pickMap = {
      equip_type: 'equip_type',
    }
    return (
      <SelectEditInputCell
        {...params}
        dictionaryName='equipment_type'
        nameField='equip_id'
        hook={useFetchEquipmentTypeList}
        pickMap={pickMap}
      />
    )
  }

  const renderEquipNameCell = (params: { row: EquipmentRow }) => {
    const value = `${params.row.equip_name ?? ''}`
    if (params.row.equip_desc) {
      return (
        <>
          {value}
          <Tooltip title={params.row.equip_desc}>
            <IconButton sx={{ marginLeft: 1 }}>
              <InfoOutlineIcon fontSize='small' color='info' />
            </IconButton>
          </Tooltip>
        </>
      )
    }
    return value
  }

  const columns: GridColDef<EquipmentRow, unknown>[] = [
    {
      field: 'type',
      headerName: 'Тип',
      width: 150,
      editable: !readOnly,
      type: 'singleSelect',
      valueOptions: ['Личное', 'Групповое'],
    },
    {
      field: 'equip_type',
      headerName: 'Тип',
      width: 120,
      editable: !readOnly,
      renderEditCell: (props: GridRenderEditCellParams<EquipmentRow, unknown>) => (
        <GridEditInputCell {...props} disabled className={'roTableInput'} />
      ),
    },
    {
      field: 'equip_name',
      headerName: 'Название',
      width: 250,
      editable: !readOnly,
      renderCell: renderEquipNameCell,
      renderEditCell: renderSelectEditCell,
    },
    {
      field: 'quantity',
      headerName: 'Количество',
      width: 120,
      editable: !readOnly,
    },
    {
      field: 'equip_id',
      headerName: '',
      width: 0,
      editable: !readOnly,
    },
  ]
  const fieldToFocus = 'type'
  const columnVisibilityModel: Record<string, boolean> = {
    equip_id: false,
  }

  const processRowUpdate = async (newRow: EquipmentRow) => {
    validationSchema.validateSync(newRow, { abortEarly: false })
    const handleSave = newRow.isNew ? handleSaveNewItem : handleSaveEditedItem

    await handleSave(newRow)
    await queryClient.invalidateQueries({ queryKey: ['event', numericEventId, 'equipment'] })
  }

  const [selectedTemplate, setSelectedTemplate] = useState('')
  const handleChangeTemplateSelect = (event: { target: { value: string } }) => {
    setSelectedTemplate(event.target.value)
  }

  const handelClickCopyTemplate = () => {
    apiClient
      .post(`/api/eventList/${numericEventId}/copyEquipmentTemplate`, {
        templateId: selectedTemplate,
      })
      .then(() =>
        queryClient.invalidateQueries({ queryKey: ['event', numericEventId, 'equipment'] }),
      )
      .catch(notifyRequestError)
  }
  const additionalButton = readOnly ? null : (
    <>
      <Select sx={{ width: 300 }} onChange={handleChangeTemplateSelect} value={selectedTemplate}>
        {templateData?.map((item) => (
          <MenuItem
            key={item.id}
            value={item.id}
          >{`${item.template_name} (${item.template_desc || ''})`}</MenuItem>
        ))}
      </Select>
      <Button
        color='primary'
        onClick={handelClickCopyTemplate}
        disabled={readOnly || !selectedTemplate}
      >
        Скопировать шаблон
      </Button>
    </>
  )
  if (!numericEventId) return null
  if (isMobile) return <MobileEventEquipmentTab data={rows} />

  return (
    <EditableTable
      rows={rows}
      setRows={setRows}
      rowModesModel={rowModesModel}
      setRowModesModel={setRowModesModel}
      columns={columns}
      processRowUpdate={processRowUpdate}
      fieldToFocus={fieldToFocus}
      columnVisibilityModel={columnVisibilityModel}
      defaultItem={defaultItem}
      isLoading={isLoading}
      handleDeleteItem={handleDeleteItem}
      isCellEditable={(params) => params.field !== 'fio' || Boolean(params.row.isNew)}
      readOnly={readOnly}
      additionalButton={additionalButton}
    />
  )
}
