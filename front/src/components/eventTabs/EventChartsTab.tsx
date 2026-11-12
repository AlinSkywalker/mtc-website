import React from 'react'
import { useFetchEventAscentChartData, useFetchEventMemberChartData } from '../../queries/event'

import ReactECharts from 'echarts-for-react'
import { Grid } from '@mui/material'
import { ROUTE_COMP_ARRAY, ROUTE_COMP_ARRAY_COLORS } from '../../constants'
import { pluralizeWord } from '../../utils/pluralizeWord'
import { useIsMobile } from '../../hooks/useIsMobile'
import type { ChartDataPoint } from '../../types/api'

interface AscentChartSeriesItem {
  value: number
  itemStyle: {
    color: string
  }
}

interface TooltipParams {
  value: number
  name: string
}

export const EventChartsTab: React.FC<{ eventId: number | string | undefined }> = ({ eventId }) => {
  const numericEventId = eventId ? Number(eventId) : undefined
  const isMobile = useIsMobile()
  const { data: ascentChartData } = useFetchEventAscentChartData(numericEventId)
  const { data: memberChartData } = useFetchEventMemberChartData(numericEventId)

  const ascentChartSeriesData: AscentChartSeriesItem[] = ROUTE_COMP_ARRAY.map((rout_comp, index) => {
    return {
      value: (ascentChartData?.find((item) => item.rout_comp === rout_comp)?.count as number | undefined) ?? 0,
      itemStyle: {
        color: ROUTE_COMP_ARRAY_COLORS[index],
      },
    }
  })

  const option = {
    xAxis: {
      type: 'category',
      data: ROUTE_COMP_ARRAY,
      name: 'Категория',
      nameLocation: 'center',
    },
    yAxis: {
      type: 'value',
    },
    tooltip: {
      trigger: 'item',
      formatter: (params: TooltipParams) => {
        return `${params.value} ${pluralizeWord(params.value, ['восхождение', 'восхождения', 'восхождений'])}`
      },
    },
    series: [
      {
        data: ascentChartSeriesData,
        type: 'bar',
      },
    ],
  }

  const memberChartOption = {
    tooltip: {
      trigger: 'item',
      formatter: (params: TooltipParams) => {
        return `${params.value} ${pluralizeWord(params.value, ['участник', 'участника', 'участников'])}`
      },
    },
    series: [
      {
        data: memberChartData as ChartDataPoint[],
        type: 'pie',
      },
    ],
  }

  if (!numericEventId) return null

  return (
    <Grid sx={{ backgroundColor: '#fff', height: 400 }} container flexWrap={'wrap'}>
      <Grid size={isMobile ? 12 : 6}>
        <ReactECharts option={option} style={{ height: '400px' }} />
      </Grid>
      <Grid size={isMobile ? 12 : 6}>
        <ReactECharts option={memberChartOption} style={{ height: '400px' }} />
      </Grid>
    </Grid>
  )
}
