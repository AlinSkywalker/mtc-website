import React from 'react'
import { Card } from '@mui/material'
import { SxProps, Theme } from '@mui/material/styles'

interface MobileTableItemProps {
  children?: React.ReactNode
  expandedData?: React.ReactNode
  handleItemClick?: (id: number) => void
  id: number
  expandedItemId?: number | null
  setExpandedItemId?: ((id: number | null) => void) | null
  sx?: SxProps<Theme>
}

export const MobileTableItem: React.FC<MobileTableItemProps> = ({
  children,
  expandedData,
  handleItemClick,
  id,
  expandedItemId,
  setExpandedItemId,
  sx,
}) => {
  const handleItemClickName = () => {
    if (expandedData && setExpandedItemId && expandedItemId !== id) {
      setExpandedItemId(id)
    } else if (handleItemClick) {
      handleItemClick(id)
    } else if (setExpandedItemId) {
      setExpandedItemId(null)
    }
  }

  const isExpanded = id === expandedItemId
  return (
    <Card onClick={handleItemClickName} sx={{ margin: 2, padding: 2, ...sx }} key={id}>
      {children}

      {isExpanded && (
        <>
          <br />
          {expandedData}
        </>
      )}
    </Card>
  )
}
