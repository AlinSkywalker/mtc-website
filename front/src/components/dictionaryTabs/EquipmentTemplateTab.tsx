import { useState } from 'react'
import { GridRowSelectionModel } from '@mui/x-data-grid'
import Grid from '@mui/material/Grid'
import { TemplateDictionaryTable } from './tables/TemplateDictionaryTable'
import { TemplateEquipDictionaryTable } from './tables/TemplateEquipDictionaryTable'

export const EquipmentTemplateTab = () => {
  const [selectedTemplate, setSelectedTemplate] = useState<number | undefined>()

  const onRowSelectionModelChange = (newRowSelectionModel: GridRowSelectionModel) => {
    let newId = -1
    newRowSelectionModel.ids.forEach((item) => {
      newId = item as number
    })
    setSelectedTemplate(newId)
  }
  return (
    <Grid container spacing={2} sx={{ width: '100%' }}>
      <Grid size={12}>
        <TemplateDictionaryTable onRowSelectionModelChange={onRowSelectionModelChange} />
      </Grid>
      <Grid size={12}>
        <TemplateEquipDictionaryTable selectedTemplate={selectedTemplate} />
      </Grid>
    </Grid>
  )
}
