import { useState } from 'react'
import { GridRowSelectionModel } from '@mui/x-data-grid'
import Grid from '@mui/material/Grid'
import { LaboratoryDictionaryTable } from './tables/LaboratoryDictionaryTable'
import { LaboratoryRouteDictionaryTable } from './tables/LaboratoryRouteDictionaryTable'

export const LaboratoryDictionaryTab = () => {
  const [selectedLaboratory, setSelectedLaboratory] = useState<number | undefined>()

  const onRowSelectionModelChange = (newRowSelectionModel: GridRowSelectionModel) => {
    let newId = -1
    newRowSelectionModel.ids.forEach((item) => {
      newId = item as number
    })
    setSelectedLaboratory(newId)
  }

  return (
    <Grid container spacing={2} sx={{ width: '100%' }}>
      <Grid size={12}>
        <LaboratoryDictionaryTable onRowSelectionModelChange={onRowSelectionModelChange} />
      </Grid>
      <Grid size={12}>
        <LaboratoryRouteDictionaryTable selectedLaboratory={selectedLaboratory} />
      </Grid>
    </Grid>
  )
}
