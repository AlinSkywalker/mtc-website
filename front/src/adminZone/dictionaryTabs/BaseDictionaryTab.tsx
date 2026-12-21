import { useState } from 'react'
import { GridRowSelectionModel } from '@mui/x-data-grid'
import Grid from '@mui/material/Grid'
import { BaseDictionaryTable } from './tables/BaseDictionaryTable'
import { BaseHouseDictionaryTable } from './tables/BaseHouseDictionaryTable'
import { BaseHouseRoomDictionaryTable } from './tables/BaseHouseRoomDictionaryTable'

export const BaseDictionaryTab = () => {
  const [selectedBase, setSelectedBase] = useState<number | undefined>()
  const [selectedBaseHouse, setSelectedBaseHouse] = useState<string | number | undefined>()

  const onRowSelectionModelChange = (newRowSelectionModel: GridRowSelectionModel) => {
    let newId = -1
    newRowSelectionModel.ids.forEach((item) => {
      newId = item as number
    })
    setSelectedBase(newId)
    setSelectedBaseHouse(undefined)
  }
  const onHouseRowSelectionModelChange = (newRowSelectionModel: GridRowSelectionModel) => {
    let newId = ''
    newRowSelectionModel.ids.forEach((item) => {
      newId = item as string
    })
    setSelectedBaseHouse(newId)
  }
  return (
    <Grid container spacing={2} sx={{ width: '100%' }}>
      <Grid size={12}>
        <BaseDictionaryTable onRowSelectionModelChange={onRowSelectionModelChange} />
      </Grid>
      <Grid size={4}>
        <BaseHouseDictionaryTable
          selectedBase={selectedBase}
          onRowSelectionModelChange={onHouseRowSelectionModelChange}
        />
      </Grid>
      <Grid size={8}>
        <BaseHouseRoomDictionaryTable
          selectedBase={selectedBase}
          selectedBaseHouse={selectedBaseHouse}
        />
      </Grid>
    </Grid>
  )
}
