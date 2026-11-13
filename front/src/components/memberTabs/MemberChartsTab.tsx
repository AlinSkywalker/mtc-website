import React, { useState } from 'react'
import { useFetchMemberAscentChartList } from '../../queries/member'
import ReactECharts from 'echarts-for-react'
import { DatePicker } from '@mui/x-date-pickers'
import { format } from 'date-fns'
import { ROUTE_COMP_ARRAY, ROUTE_COMP_ARRAY_COLORS } from '../../constants'
import { Grid } from '@mui/material'

interface MemberChartsTabProps {
  memberId: number | undefined
  [key: string]: unknown
}

// interface ChartDataPoint {
//   asc_date: string
//   route_comp: string
// }

export const MemberChartsTab: React.FC<MemberChartsTabProps> = ({ memberId }) => {
  const [dateFrom, setDateFrom] = useState<Date | null>(null)
  const [dateTo, setDateTo] = useState<Date | null>(null)

  const dateParams = {
    dateFrom: dateFrom ? format(dateFrom, 'yyyy-MM-dd') : null,
    dateTo: dateTo ? format(dateTo, 'yyyy-MM-dd') : null,
  }

  const { data } = useFetchMemberAscentChartList(memberId ?? 0, dateParams)

  // const echartsRef = useRef(null)

  // useEffect(() => {
  //   chartInstance = echartsRef.current.getEchartsInstance()

  //   // Дальнейшее управление

  //   // Например,  chartInstance.resize()
  // }, [])

  const ascentChartData: [number, number][] =
    data?.map(([asc_date, route_comp]) => [
      Date.parse(asc_date),
      ROUTE_COMP_ARRAY.findIndex((item) => item === route_comp) + 1,
    ]) || []

  const RU_MONTHS = [
    'янв',
    'фев',
    'мар',
    'апр',
    'май',
    'июн',
    'июл',
    'авг',
    'сен',
    'окт',
    'ноя',
    'дек',
  ]

  const ascentChartOption = {
    xAxis: {
      type: 'time',
      name: 'Дата',
      axisLabel: {
        formatter: (value: number) => {
          const date = new Date(value)
          const day = date.getDate()
          const month = RU_MONTHS[date.getMonth()]
          const year = date.getFullYear()
          return `${day} ${month} ${year}`
        },
      },
      // nameLocation: 'center',
    },
    yAxis: {
      // type: 'category',
      // data: ROUTE_COMP_ARRAY,
      name: 'Категория',
      axisLabel: { show: false },
      axisTick: { show: false },
    },
    visualMap: {
      type: 'piecewise',
      pieces: [
        { min: 1, max: 1, color: ROUTE_COMP_ARRAY_COLORS[0] as string, label: '1Б' },
        { min: 2, max: 2, color: ROUTE_COMP_ARRAY_COLORS[1] as string, label: '2А' },
        { min: 3, max: 3, color: ROUTE_COMP_ARRAY_COLORS[2] as string, label: '2Б' },
        { min: 4, max: 4, color: ROUTE_COMP_ARRAY_COLORS[3] as string, label: '3А' },
        { min: 5, max: 5, color: ROUTE_COMP_ARRAY_COLORS[4] as string, label: '3Б' },
        { min: 6, max: 6, color: ROUTE_COMP_ARRAY_COLORS[5] as string, label: '4А' },
        { min: 7, max: 7, color: ROUTE_COMP_ARRAY_COLORS[6] as string, label: '4Б' },
        { min: 8, max: 8, color: ROUTE_COMP_ARRAY_COLORS[7] as string, label: '5А' },
        { min: 9, max: 9, color: ROUTE_COMP_ARRAY_COLORS[8] as string, label: '5Б' },
        { min: 10, max: 10, color: ROUTE_COMP_ARRAY_COLORS[9] as string, label: '6А' },
        { min: 11, max: 11, color: ROUTE_COMP_ARRAY_COLORS[10] as string, label: '6Б' },
      ],
      orient: 'horizontal',
      left: 'center',
      bottom: 20,
      showLabel: true,
    },
    tooltip: {
      trigger: 'item',
      formatter: (params: { value: [number, number]; data: [number, number] }) => {
        // Красивый вывод при наведении
        const date = new Date(params.value[0]).toLocaleDateString('ru-RU')
        const category = params.value[1]
        return `Дата: ${date}<br/>Категория: ${ROUTE_COMP_ARRAY[category - 1]}`
      },
    },
    series: [
      {
        data: ascentChartData,
        type: 'bar',
      },
    ],
  }

  if (!memberId) return null

  return (
    <Grid container direction='column' sx={{ backgroundColor: '#fff', height: 400 }}>
      <Grid sx={{ p: 1, display: 'flex', gap: 2 }}>
        <DatePicker
          label='Дата от'
          value={dateFrom}
          onChange={(newValue) => setDateFrom(newValue)}
          sx={{ width: 180 }}
          slotProps={{ field: { clearable: true, onClear: () => setDateFrom(null) } }}
        />
        <DatePicker
          label='Дата до'
          value={dateTo}
          onChange={(newValue) => setDateTo(newValue)}
          sx={{ width: 180 }}
          slotProps={{ field: { clearable: true, onClear: () => setDateTo(null) } }}
        />
      </Grid>
      <Grid sx={{ flex: 1 }}>
        <ReactECharts option={ascentChartOption} style={{ height: '100%' }} />
      </Grid>
    </Grid>
  )
}
