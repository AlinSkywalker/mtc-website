import { handleAsync } from '../../utils/asyncAction'
import type { GridRowId } from '@mui/x-data-grid'
import { Link } from '@mui/material'
import { type FileColumnDef, handleDownloadFile } from './gridFileDownload'

export function GridFileCell({
  value,
  id,
  colDef,
}: {
  value: string
  id: GridRowId
  colDef: FileColumnDef
}) {
  return (
    <Link
      onClick={handleAsync(
        handleDownloadFile(id, colDef.downloadApiPath, colDef.filePathField, colDef.fileNameField),
      )}
    >
      {value}
    </Link>
  )
}
