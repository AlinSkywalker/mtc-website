import React, { useState } from 'react'
import CardContent from '@mui/material/CardContent'
import Grid from '@mui/material/Grid'
import Container from '@mui/material/Container'
import { format } from 'date-fns'
import { CircularProgress, IconButton, Typography } from '@mui/material'
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown'
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp'
import { useIsMobile } from '../hooks/useIsMobile'
import { useFetchEventInstructorsList } from '../queries/event'
import { useFetchEventBaseList } from '../queries/eventBase'
import { getFormattedNumber } from '../utils/numbers'
import { EventMemberPopover } from '../components/EventMemberPopover'
import { EventBasePopover } from '../components/EventBasePopover'

interface StaffMember {
  id: number
  fio: string
}

interface EventData {
  id: number
  event_full_desc: string
  event_start: Date | string
  event_finish: Date | string
  st: StaffMember
  ob: StaffMember
  doctor: StaffMember
  raion_name_list?: string[]
  price?: number
  price_sport?: number
  price_tourist?: number
  sport_prepaymnet?: number
  price_desc?: string
  price_sport_desc?: string
  price_tourist_desc?: string
}

interface EventInfoROProps {
  eventData: EventData
  isLoading: boolean
}

interface InstructorItem {
  id: number
  member_id: number
  fio: string
}

interface BaseItem {
  id: number
  base_id: number
  base_name: string
}

const dashedTextStyle: React.CSSProperties = { textDecoration: 'underline dashed #1976d2', cursor: 'pointer' }

export const EventInfoRO: React.FC<EventInfoROProps> = ({ eventData: data, isLoading }) => {
  const isMobile = useIsMobile()

  const { data: eventBaseData } = useFetchEventBaseList(data.id)
  const { data: eventInstructorsData } = useFetchEventInstructorsList(data.id)

  const [memberData, setMemberData] = useState<number | null>(null)
  const [baseData, setBaseData] = useState<number | null>(null)
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null)
  const [anchorElBase, setAnchorElBase] = useState<HTMLElement | null>(null)
  const [priceDescOpen, setPriceDescOpen] = useState(false)
  const [priceSportDescOpen, setPriceSportDescOpen] = useState(false)
  const open = Boolean(anchorEl)
  const openBase = Boolean(anchorElBase)

  if (isLoading) {
    return (
      <Container
        maxWidth={false}
        sx={{ height: '100vh', backgroundColor: { xs: '#fff', md: '#f4f4f4' } }}
      >
        <CircularProgress />
      </Container>
    )
  }
  const price = getFormattedNumber(data.price)
  const price_sport = getFormattedNumber(data.price_sport)
  const price_tourist = getFormattedNumber(data.price_tourist)
  const sport_prepaymnet = getFormattedNumber(data.sport_prepaymnet)

  const handleClickMember = async (memberId: number, event: React.MouseEvent<HTMLElement>) => {
    try {
      setAnchorEl(event.currentTarget)
      setMemberData(memberId)
    } catch {
      // ignore
    }
  }

  const handleClickBase = async (baseId: number, event: React.MouseEvent<HTMLElement>) => {
    try {
      setAnchorElBase(event.currentTarget)
      setBaseData(baseId)
    } catch {
      // ignore
    }
  }

  const baseList = eventBaseData as BaseItem[] | undefined
  const instructorsList = eventInstructorsData as InstructorItem[] | undefined

  return (
    <CardContent>
      <Grid container flexDirection='row' spacing={2}>
        <Grid size={12}>
          <Typography sx={{ fontWeight: 'bold' }}>Описание</Typography>
          <Typography sx={{ whiteSpace: 'pre-wrap' }}>{data.event_full_desc}</Typography>
        </Grid>
        <Grid size={isMobile ? 12 : 4}>
          <Typography sx={{ fontWeight: 'bold' }}>Дата начала</Typography>
          <Typography>{format(data.event_start, 'dd.MM.yyyy')}</Typography>
        </Grid>
        <Grid size={isMobile ? 12 : 4}>
          <Typography sx={{ fontWeight: 'bold' }}>Дата окончания</Typography>
          <Typography>{format(data.event_finish, 'dd.MM.yyyy')}</Typography>
        </Grid>
        <Grid container size={12}>
          <Grid size={isMobile ? 12 : 4}>
            <Typography sx={{ fontWeight: 'bold' }}>Старший тренер</Typography>
            <Typography sx={dashedTextStyle} onClick={(e) => handleClickMember(data.st.id, e)}>
              {data.st.fio}
            </Typography>
          </Grid>
          <Grid size={isMobile ? 12 : 4}>
            <Typography sx={{ fontWeight: 'bold' }}>Ответственный за безопасность</Typography>
            <Typography sx={dashedTextStyle} onClick={(e) => handleClickMember(data.ob.id, e)}>
              {data.ob.fio}
            </Typography>
          </Grid>
          {data.doctor.fio && (
            <Grid size={isMobile ? 12 : 4}>
              <Typography sx={{ fontWeight: 'bold' }}>Врач</Typography>
              <Typography
                sx={dashedTextStyle}
                onClick={(e) => handleClickMember(data.doctor.id, e)}
              >
                {data.doctor.fio}
              </Typography>
            </Grid>
          )}
        </Grid>

        <Grid size={12}>
          <Typography sx={{ fontWeight: 'bold' }}>Район проведения</Typography>
          {data?.raion_name_list?.map((baseItem, index) => (
            <Typography key={index}>{baseItem}</Typography>
          ))}
        </Grid>
        {(price || price_tourist) && (
          <Grid container size={isMobile ? 12 : 4} spacing={2} direction={'column'}>
            {price && (
              <Grid>
                <Grid container alignItems='center'>
                  <Typography sx={{ fontWeight: 'bold' }}>Путевка на учебную смену</Typography>
                </Grid>

                <Grid container alignItems='center' spacing={1}>
                  <Typography>{price}</Typography>
                  {data.price_desc && (
                    <IconButton size='small' onClick={() => setPriceDescOpen(!priceDescOpen)}>
                      {priceDescOpen ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
                    </IconButton>
                  )}
                </Grid>
                {priceDescOpen && (
                  <Typography
                    sx={{ fontSize: '0.875rem', color: 'text.secondary', whiteSpace: 'pre-wrap' }}
                  >
                    {data.price_desc}
                  </Typography>
                )}
              </Grid>
            )}
            {price_tourist && (
              <Grid>
                <Grid container alignItems='center'>
                  <Typography sx={{ fontWeight: 'bold' }}>Предоплата учебной смены</Typography>
                </Grid>

                <Grid container alignItems='center' spacing={1}>
                  <Typography>{price_tourist}</Typography>
                </Grid>
              </Grid>
            )}
          </Grid>
        )}
        {(price_sport || sport_prepaymnet) && (
          <Grid container size={isMobile ? 12 : 4} spacing={2} direction={'column'}>
            {price_sport && (
              <Grid>
                <Grid container alignItems='center'>
                  <Typography sx={{ fontWeight: 'bold' }}>Путевка на спортивную смену</Typography>
                </Grid>

                <Grid container alignItems='center' spacing={1}>
                  <Typography>{price_sport}</Typography>
                  {data.price_sport_desc && (
                    <IconButton
                      size='small'
                      onClick={() => setPriceSportDescOpen(!priceSportDescOpen)}
                    >
                      {priceSportDescOpen ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
                    </IconButton>
                  )}
                </Grid>
                {priceSportDescOpen && (
                  <Typography
                    sx={{ fontSize: '0.875rem', color: 'text.secondary', whiteSpace: 'pre-wrap' }}
                  >
                    {data.price_sport_desc}
                  </Typography>
                )}
              </Grid>
            )}
            {sport_prepaymnet && (
              <Grid>
                <Grid container alignItems='center'>
                  <Typography sx={{ fontWeight: 'bold' }}>Предоплата спортивной смены</Typography>
                </Grid>

                <Grid container alignItems='center' spacing={1}>
                  <Typography>{sport_prepaymnet}</Typography>
                </Grid>
              </Grid>
            )}
          </Grid>
        )}
        {data.price_tourist_desc && (
          <Grid size={12}>
            <Grid container alignItems='center'>
              <Typography sx={{ fontWeight: 'bold' }}>Условия оплаты и отмены</Typography>
            </Grid>

            <Grid container alignItems='center' spacing={1}>
              <Typography>{data.price_tourist_desc}</Typography>
            </Grid>
          </Grid>
        )}
        {instructorsList && (
          <Grid container size={12}>
            <Grid size={isMobile ? 12 : 6}>
              <Typography sx={{ fontWeight: 'bold' }}>Инструкторско/тренерский состав</Typography>
              {instructorsList.map((item) => (
                <Typography
                  key={item.id}
                  sx={dashedTextStyle}
                  onClick={(e) => handleClickMember(item.member_id, e)}
                >
                  {item.fio}
                </Typography>
              ))}
            </Grid>
          </Grid>
        )}

        {baseList?.length && baseList.length >= 0 && (
          <Grid size={12}>
            <Typography sx={{ fontWeight: 'bold' }}>Проживание</Typography>
            {baseList.map((item) => (
              <Typography
                key={item.id}
                sx={dashedTextStyle}
                onClick={(e) => handleClickBase(item.base_id, e)}
              >
                {item.base_name}
              </Typography>
            ))}
          </Grid>
        )}
      </Grid>
      {open && (
        <EventMemberPopover
          memberId={memberData ? Number(memberData) : 0}
          anchorEl={anchorEl}
          setAnchorEl={setAnchorEl}
          open={open}
        />
      )}
      {openBase && (
        <EventBasePopover
          baseId={String(baseData)}
          anchorEl={anchorElBase}
          setAnchorEl={setAnchorElBase}
          open={openBase}
        />
      )}
    </CardContent>
  )
}
