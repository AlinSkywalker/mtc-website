import React, { useState, useContext } from 'react'
import { useFetchMainPageEventList } from '../../../queries/event'
import { Grid, IconButton, Tooltip, Typography } from '@mui/material'
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown'
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp'
import { format, parseISO } from 'date-fns'
import { MobileTableItem } from '../../../components/MobileTableItem'
import { useIsMobile } from '../../../hooks/useIsMobile'
import { getFormattedNumber } from '../../../utils/numbers'
import { EventMemberPopover } from '../../../components/EventMemberPopover'
import { EventBasePopover } from '../../../components/EventBasePopover'
import InfoOutlineIcon from '@mui/icons-material/InfoOutline'
import { AuthContext } from '../../AuthContext'
import { useNavigate } from 'react-router-dom'
import { EventItem } from '../../../types/api'

interface PriceDescState {
  [key: number]: boolean
}

const dashedTextStyle = { textDecoration: 'underline dashed #1976d2', cursor: 'pointer' as const }

export const MainPageEventListTable: React.FC = () => {
  const authContext = useContext(AuthContext)
  const isAuthenticated = authContext?.isAuthenticated ?? false
  const navigate = useNavigate()
  const { data } = useFetchMainPageEventList()
  const isMobile = useIsMobile()

  const [memberData, setMemberData] = useState<number | null>(null)
  const [baseData, setBaseData] = useState<number | null>(null)
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null)
  const [anchorElBase, setAnchorElBase] = useState<HTMLElement | null>(null)
  const open = Boolean(anchorEl)
  const openBase = Boolean(anchorElBase)

  const [expandedItemId, setExpandedItemId] = useState<number | null>(null)
  const [priceDescOpen, setPriceDescOpen] = useState<PriceDescState>({})
  const [priceSportDescOpen, setPriceSportDescOpen] = useState<PriceDescState>({})
  const [priceTouristDescOpen, setPriceTouristDescOpen] = useState<PriceDescState>({})

  const handleItemClick = (id: number) => {
    navigate(`/crm/event/${id}`)
  }

  const renderEventItem = (eventItem: EventItem) => {
    const eventStart = eventItem.event_start
      ? format(parseISO(eventItem.event_start), 'dd.MM.yyyy')
      : ''
    const eventFinish = eventItem.event_finish
      ? format(parseISO(eventItem.event_finish), 'dd.MM.yyyy')
      : ''

    const price = getFormattedNumber(eventItem.price)
    const price_sport = getFormattedNumber(eventItem.price_sport)
    const price_tourist = getFormattedNumber(eventItem.price_tourist)

    const togglePriceDesc = (setId: React.Dispatch<React.SetStateAction<PriceDescState>>) => {
      setId((prev) => ({ ...prev, [eventItem.id]: !prev[eventItem.id] }))
    }

    const handleClickMember = (memberId: number, event: React.MouseEvent<HTMLElement>) => {
      event.stopPropagation()
      setAnchorEl(event.currentTarget)
      setMemberData(memberId)
    }

    const handleClickBase = (baseId: number, event: React.MouseEvent<HTMLElement>) => {
      event.stopPropagation()
      setAnchorElBase(event.currentTarget)
      setBaseData(baseId)
    }

    const expandedData = (
      <>
        {!isMobile && <Grid size={4}></Grid>}
        <Grid size={isMobile ? 12 : 4}>
          <Typography sx={{ fontWeight: 'bold', whiteSpace: 'pre-wrap' }}>Описание</Typography>
          <Typography sx={{ whiteSpace: 'pre-wrap' }}>{eventItem.event_full_desc}</Typography>
        </Grid>
        <Grid size={isMobile ? 12 : 4}>
          <Typography sx={{ fontWeight: 'bold' }}>Старший тренер</Typography>
          <Typography>{eventItem.st_fio}</Typography>
        </Grid>
        <Grid size={isMobile ? 12 : 4}>
          <Typography sx={{ fontWeight: 'bold' }}>Ответственный за безопасность</Typography>
          <Typography>{eventItem.ob_fio}</Typography>
        </Grid>
        <Grid size={isMobile ? 12 : 4}>
          <Typography sx={{ fontWeight: 'bold' }}>Врач</Typography>
          <Typography>{eventItem.doctor_fio}</Typography>
        </Grid>
        <Grid size={isMobile ? 12 : 4}>
          <Typography sx={{ fontWeight: 'bold' }}>Район проведения</Typography>
          {(eventItem?.raion_name_list as string[])?.map((baseItem, index) => (
            <Typography key={index}>{baseItem}</Typography>
          ))}
        </Grid>
        <Grid size={isMobile ? 12 : 2}>
          <Grid container alignItems='center'>
            <Typography sx={{ fontWeight: 'bold' }}>Путевка на учебную смену</Typography>
            <Tooltip
              title='Средства идут на проведение лекционных и практических занятий по различным предметам альпинисткой подготовки, проверке уровня профессиональных знаний и навыков участников, а также совершения восхождений согласно этапом подготовки. 
Включает в себя Стартовый и Организационный взносы'
            >
              <IconButton onClick={(e) => e.stopPropagation()}>
                <InfoOutlineIcon fontSize='small' color='info' />
              </IconButton>
            </Tooltip>
          </Grid>
          <Grid container alignItems='center' spacing={1}>
            <Typography>{price}</Typography>
            {eventItem.price_desc && (
              <IconButton
                size='small'
                onClick={(e) => {
                  e.stopPropagation()
                  togglePriceDesc(setPriceDescOpen)
                }}
              >
                {priceDescOpen[eventItem.id] ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
              </IconButton>
            )}
          </Grid>
          {priceDescOpen[eventItem.id] && (
            <Typography
              sx={{ fontSize: '0.875rem', color: 'text.secondary', whiteSpace: 'pre-wrap' }}
            >
              {eventItem.price_desc}
            </Typography>
          )}
        </Grid>
        <Grid size={isMobile ? 12 : 2}>
          <Grid container alignItems='center'>
            <Typography sx={{ fontWeight: 'bold' }}>Путевка на спортивную смену</Typography>
            <Tooltip title='Средства идут на организацию соревнования, в том числе на оплату труда ответственного за безопасность, старшего тренера и судейской бригады, заполнение альпинистских книжек, составлений протоколов, изготовление медалей, грамот и других атрибутов.'>
              <IconButton onClick={(e) => e.stopPropagation()}>
                <InfoOutlineIcon fontSize='small' color='info' />
              </IconButton>
            </Tooltip>
          </Grid>
          <Grid container alignItems='center' spacing={1}>
            <Typography>{price_sport}</Typography>
            {eventItem.price_sport_desc && (
              <IconButton
                size='small'
                onClick={(e) => {
                  e.stopPropagation()
                  togglePriceDesc(setPriceSportDescOpen)
                }}
              >
                {priceSportDescOpen[eventItem.id] ? (
                  <KeyboardArrowUpIcon />
                ) : (
                  <KeyboardArrowDownIcon />
                )}
              </IconButton>
            )}
          </Grid>
          {priceSportDescOpen[eventItem.id] && (
            <Typography
              sx={{ fontSize: '0.875rem', color: 'text.secondary', whiteSpace: 'pre-wrap' }}
            >
              {eventItem.price_sport_desc}
            </Typography>
          )}
        </Grid>
        <Grid size={isMobile ? 12 : 2}>
          <Grid container alignItems='center'>
            <Typography sx={{ fontWeight: 'bold' }}>Предоплата</Typography>
            <Tooltip title='Взымается с болельщиков, сочувствующих и просто отдыхающих пользующихся услугами организации текущего мероприятия, таких как бронирование жилья, трансфера к месту проведения мероприятия, предоставление информации об инфраструктуре района.'>
              <IconButton onClick={(e) => e.stopPropagation()}>
                <InfoOutlineIcon fontSize='small' color='info' />
              </IconButton>
            </Tooltip>
          </Grid>
          <Grid container alignItems='center' spacing={1}>
            <Typography>{price_tourist}</Typography>
            {eventItem.price_tourist_desc && (
              <IconButton
                size='small'
                onClick={(e) => {
                  e.stopPropagation()
                  togglePriceDesc(setPriceTouristDescOpen)
                }}
              >
                {priceTouristDescOpen[eventItem.id] ? (
                  <KeyboardArrowUpIcon />
                ) : (
                  <KeyboardArrowDownIcon />
                )}
              </IconButton>
            )}
          </Grid>
          {priceTouristDescOpen[eventItem.id] && (
            <Typography
              sx={{ fontSize: '0.875rem', color: 'text.secondary', whiteSpace: 'pre-wrap' }}
            >
              {eventItem.price_tourist_desc}
            </Typography>
          )}
        </Grid>
        <Grid size={isMobile ? 12 : 4}>
          <Typography sx={{ fontWeight: 'bold' }}>Отделения</Typography>
          {(eventItem.depart_types_list as string[])?.map((departItem, index) => {
            const startDates = eventItem.depart_start_dates_list as string[] | undefined
            const finishDates = eventItem.depart_finish_dates_list as string[] | undefined
            const start = startDates?.[index]
              ? format(parseISO(startDates[index]), 'dd.MM.yyyy')
              : ''
            const finish = finishDates?.[index]
              ? format(parseISO(finishDates[index]), 'dd.MM.yyyy')
              : ''
            const instructorType = ['СО', 'НП', 'УТ'].includes(departItem) ? 'Инструктор' : 'Тренер'
            const instructorsIdList = eventItem.depart_instructors_id_list as (number | null)[] | undefined
            const instructorsFioList = eventItem.depart_instructors_fio_list as (string | null)[] | undefined
            const instructorId = instructorsIdList?.[index] ?? 0
            return (
              <div key={index}>
                <Typography component='span'>
                  {`${departItem} (${start} - ${finish}). ${instructorType} - `}
                </Typography>
                <Typography
                  sx={dashedTextStyle}
                  onClick={(e) => handleClickMember(instructorId, e)}
                  component='span'
                >
                  {instructorsFioList?.[index]}
                </Typography>
              </div>
            )
          })}
        </Grid>
        <Grid size={12}>
          <Typography sx={{ fontWeight: 'bold' }}>Проживание</Typography>
          {(eventItem?.base_names_list as string[])?.map((baseItem, index) => {
            const baseIdList = eventItem.base_id_list as (number | null)[] | undefined
            const baseId = baseIdList?.[index] ?? 0
            return (
              <Typography
                key={index}
                sx={dashedTextStyle}
                onClick={(e) => handleClickBase(baseId, e)}
              >
                {baseItem}
              </Typography>
            )
          })}
        </Grid>
        {open && (
          <EventMemberPopover
            memberId={memberData ?? 0}
            anchorEl={anchorEl}
            setAnchorEl={setAnchorEl}
            open={open}
          />
        )}
        {openBase && (
          <EventBasePopover
            baseId={String(baseData ?? 0)}
            anchorEl={anchorElBase}
            setAnchorEl={setAnchorElBase}
            open={openBase}
          />
        )}
      </>
    )

    const cardSx = eventItem.background_color ? { backgroundColor: eventItem.background_color } : {}

    return (
      <MobileTableItem
        key={eventItem.id}
        id={eventItem.id}
        expandedData={expandedData}
        expandedItemId={expandedItemId}
        setExpandedItemId={isAuthenticated ? setExpandedItemId : undefined}
        handleItemClick={isAuthenticated ? handleItemClick : undefined}
        sx={cardSx}
      >
        <Typography variant='h5'>{eventItem.event_name}</Typography>
        <Typography>
          {eventStart} - {eventFinish}
        </Typography>
        <Typography>{eventItem.event_desc}</Typography>
      </MobileTableItem>
    )
  }

  if (!data) return null
  return (
    <Grid>
      <Grid sx={{ textAlign: 'center', m: 1 }}>
        <Typography variant='h4'>Предстоящие мероприятия</Typography>
      </Grid>

      {data?.map(renderEventItem)}
    </Grid>
  )
}
