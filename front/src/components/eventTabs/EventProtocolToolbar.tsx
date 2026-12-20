import FileDownloadIcon from '@mui/icons-material/FileDownload'
import Tooltip from '@mui/material/Tooltip'
import { ExportCsv, Toolbar, ToolbarButton, type GridToolbarProps } from '@mui/x-data-grid'

export function EventProtocolToolbar({ csvOptions }: GridToolbarProps) {
  return (
    <Toolbar>
      <Tooltip title='Скачать CSV'>
        <ExportCsv render={<ToolbarButton />} options={csvOptions}>
          <FileDownloadIcon fontSize='small' />
        </ExportCsv>
      </Tooltip>
    </Toolbar>
  )
}
