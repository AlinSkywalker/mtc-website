import type { GridColDef, GridRenderEditCellParams } from '@mui/x-data-grid'
import { notifyRequestError } from '../../../utils/asyncAction'
import { useEditableRows } from '../../useEditableRows'
import { useCallback, useState } from 'react'
import { GridRowId, GridRowModesModel, GridEditInputCell } from '@mui/x-data-grid'
import {
  useFetchEquipmentTemplateEquip,
  useFetchEquipmentTypeList,
} from '../../../queries/equipment'
import apiClient from '../../../api/api'
import { useQueryClient } from '@tanstack/react-query'
import { EditableTable } from '../../EditableTable'
import * as Yup from 'yup'
import { SelectEditInputCell } from '../../dataGridCell/SelectEditInputCell'

interface TemplateEquipDictionaryRow extends Record<string, unknown> {
  type: string
  equip_name: string
  quantity: number
  equip_type?: string
  equip_id?: string
  id: GridRowId
  isNew?: boolean
}

const defaultItem: Omit<TemplateEquipDictionaryRow, 'id' | 'isNew'> = {
  type: '',
  equip_name: '',
  quantity: 1,
}

const validationSchema = Yup.object({
  equip_id: Yup.string().required('Поле обязательно для заполнения'),
  quantity: Yup.number().required('Поле обязательно для заполнения'),
  type: Yup.string().required('Поле обязательно для заполнения'),
})

interface TemplateEquipDictionaryTableProps {
  selectedTemplate: number | null | undefined
}

export const TemplateEquipDictionaryTable = ({
  selectedTemplate,
}: TemplateEquipDictionaryTableProps) => {
  const queryClient = useQueryClient()
  const { isLoading, data } = useFetchEquipmentTemplateEquip(selectedTemplate)

  const [rows, setRows] = useEditableRows<TemplateEquipDictionaryRow>(
    data as TemplateEquipDictionaryRow[] | undefined,
  )
  const [rowModesModel, setRowModesModel] = useState<GridRowModesModel>({})

  const handleSaveNewItem = (data: TemplateEquipDictionaryRow) => {
    const { id, isNew, ...postedData } = data
    return apiClient.put(`/api/dictionary/equipmentTemplate/${selectedTemplate}/equip`, {
      ...postedData,
      labatr_lab: selectedTemplate,
    })
  }

  const handleDeleteItem = (id: GridRowId) => () => {
    apiClient
      .delete(`/api/dictionary/equipmentTemplate/${selectedTemplate}/equip/${id}`)
      .then(() =>
        queryClient.invalidateQueries({
          queryKey: ['equipmentTemplateEquipDictionary', selectedTemplate],
        }),
      )
      .catch(notifyRequestError)
  }

  const handleSaveEditedItem = useCallback(
    (data: TemplateEquipDictionaryRow) => {
      const { id, isNew, ...postedData } = data
      return apiClient.post(
        `/api/dictionary/equipmentTemplate/${selectedTemplate}/equip/${id}`,
        postedData,
      )
    },
    [selectedTemplate],
  )

  const renderSelectEditCell = (
    params: GridRenderEditCellParams<TemplateEquipDictionaryRow, unknown>,
  ) => {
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

  const columns: GridColDef<TemplateEquipDictionaryRow, unknown>[] = [
    {
      field: 'type',
      headerName: 'Тип',
      width: 150,
      editable: true,
      type: 'singleSelect',
      valueOptions: ['Личное', 'Групповое'],
    },
    {
      field: 'equip_type',
      headerName: 'Тип',
      width: 120,
      editable: true,
      renderEditCell: (props: GridRenderEditCellParams<TemplateEquipDictionaryRow, unknown>) => (
        <GridEditInputCell {...props} disabled className='roTableInput' />
      ),
    },
    {
      field: 'equip_name',
      headerName: 'Название',
      width: 250,
      editable: true,
      renderEditCell: renderSelectEditCell,
    },
    {
      field: 'quantity',
      headerName: 'Количество',
      width: 120,
      editable: true,
    },
    {
      field: 'equip_id',
      headerName: '',
      width: 0,
      editable: true,
    },
  ]

  const fieldToFocus = 'type'
  const columnVisibilityModel = {
    equip_id: false,
  }

  const processRowUpdate = async (newRow: TemplateEquipDictionaryRow) => {
    validationSchema.validateSync(newRow, { abortEarly: false })
    const handleSave = newRow.isNew ? handleSaveNewItem : handleSaveEditedItem
    await handleSave(newRow)
    await queryClient.invalidateQueries({
      queryKey: ['equipmentTemplateEquipDictionary', selectedTemplate],
    })
  }

  return (
    <>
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
        height='600'
      />
    </>
  )
}
