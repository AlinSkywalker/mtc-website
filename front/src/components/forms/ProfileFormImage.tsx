import { useEffect, useRef, useState } from 'react'
import { Dialog } from '@mui/material'
import { useDropzone } from 'react-dropzone'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { FlipHorizontal, FlipVertical, ImagePlus, RotateCw, X } from 'lucide-react'
import apiClient from '../../api/api'
import defaultImage from '../../assets/default_profile.jpg'
import { Button } from '../ui/button'

interface Props {
  photo?: string | null
  currentMemberId: number
  currentUserId: number
}

const initial = { x: 0, y: 0, zoom: 1, turns: 0, flipX: 1, flipY: 1 }
type Crop = typeof initial

// Offsets are fractions of the square viewport, independent of screen resolution.
function constrain(image: HTMLImageElement, crop: Crop) {
  const { naturalWidth: w, naturalHeight: h } = image
  const scale = crop.zoom / Math.min(w, h)
  const limit = (value: number, length: number) => {
    const max = Math.max(0, (length * scale - 1) / 2)
    return Math.max(-max, Math.min(max, value))
  }
  return {
    ...crop,
    x: limit(crop.x, crop.turns % 2 ? h : w),
    y: limit(crop.y, crop.turns % 2 ? w : h),
  }
}

function draw(canvas: HTMLCanvasElement, image: HTMLImageElement, crop: Crop) {
  const ctx = canvas.getContext('2d')!
  const size = canvas.width
  const scale = (size * crop.zoom) / Math.min(image.naturalWidth, image.naturalHeight)
  ctx.clearRect(0, 0, size, size)
  ctx.save()
  ctx.translate(size * (0.5 + crop.x), size * (0.5 + crop.y))
  ctx.scale(crop.flipX, crop.flipY)
  ctx.rotate((crop.turns * Math.PI) / 2)
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(
    image,
    (-image.naturalWidth * scale) / 2,
    (-image.naturalHeight * scale) / 2,
    image.naturalWidth * scale,
    image.naturalHeight * scale,
  )
  ctx.restore()
}

function PhotoDialog({
  photo,
  currentMemberId,
  currentUserId,
  close,
}: Props & { close: () => void }) {
  const client = useQueryClient()
  const [file, setFile] = useState<File>()
  const [image, setImage] = useState<HTMLImageElement>()
  const [crop, setCrop] = useState(initial)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const canvas = useRef<HTMLCanvasElement>(null)
  const drag = useRef<{ id: number; x: number; y: number } | null>(null)
  const { data: fullPhoto } = useQuery({
    queryKey: ['profilePhoto', currentMemberId],
    queryFn: async () =>
      (await apiClient.get('/api/memberList/' + currentMemberId + '/photo')).data.member_photo as
        | string
        | null,
  })

  useEffect(() => {
    if (!file) return
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => setImage(img)
    img.onerror = () => {
      setFile(undefined)
      setError('Не удалось открыть изображение. Выберите другой файл.')
    }
    img.src = url
    return () => {
      img.onload = null
      img.onerror = null
      URL.revokeObjectURL(url)
    }
  }, [file])

  useEffect(() => {
    if (image && canvas.current) draw(canvas.current, image, crop)
  }, [image, crop])

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    accept: { 'image/*': [] },
    multiple: false,
    maxSize: 10 * 1024 * 1024,
    disabled: saving,
    onDropAccepted: ([selected]) => {
      setError('')
      setCrop(initial)
      setImage(undefined)
      setFile(selected)
    },
    onDropRejected: () => setError('Выберите одно изображение размером до 10 МБ.'),
  })

  function update(changes: Partial<Crop>) {
    if (image && !saving) setCrop((previous) => constrain(image, { ...previous, ...changes }))
  }

  async function save() {
    if (!image || saving) return
    setSaving(true)
    setError('')
    try {
      const exportPhoto = (size: number) => {
        const output = document.createElement('canvas')
        output.width = output.height = size
        draw(output, image, crop)
        return output.toDataURL('image/png')
      }
      const size = Math.min(2048, image.naturalWidth, image.naturalHeight)
      await apiClient.post('/api/profile/' + currentMemberId + '/setPhoto', {
        newPhoto: exportPhoto(size),
        newPhotoPreview: exportPhoto(200),
      })
      client.removeQueries({ queryKey: ['profilePhoto', currentMemberId] })
      void client.invalidateQueries({ queryKey: ['profile', currentUserId] })
      void client.invalidateQueries({ queryKey: ['external', 'member', currentMemberId] })
      close()
    } catch {
      setError('Не удалось сохранить фото. Попробуйте ещё раз.')
      setSaving(false)
    }
  }

  return (
    <Dialog
      open
      maxWidth={false}
      onClose={saving ? undefined : close}
      aria-labelledby='photo-title'
      slotProps={{
        backdrop: { sx: { backgroundColor: '#131b2687' } },
        paper: {
          sx: {
            width: 496,
            m: '16px',
            maxWidth: 'calc(100% - 32px)',
            maxHeight: 'calc(100dvh - 32px)',
            borderRadius: '8px',
            boxShadow: 'none',
          },
        },
      }}
    >
      <div className='club flex min-h-0 flex-col bg-white'>
        <header className='flex items-start justify-between gap-3 border-b p-4 sm:p-6'>
          <div>
            <h2
              id='photo-title'
              className='font-display text-[17px] leading-[23px] font-bold sm:text-[22px] sm:leading-[30px]'
            >
              Фото профиля
            </h2>
            <p className='mt-1 text-sm text-muted-foreground'>
              {image
                ? 'Перемещайте фото и меняйте масштаб, чтобы выбрать кадр.'
                : 'Выберите квадратное фото или обрежьте его после загрузки.'}
            </p>
          </div>
          <Button
            variant='ghost'
            size='icon'
            aria-label='Закрыть'
            disabled={saving}
            onClick={close}
          >
            <X className='size-5' />
          </Button>
        </header>
        <div className='grid gap-4 overflow-y-auto bg-background p-4 sm:p-6'>
          <input {...getInputProps()} />
          {!image ? (
            <>
              <img
                className='mx-auto size-28 rounded-lg object-cover sm:size-36'
                alt='Текущее фото профиля'
                src={fullPhoto || photo || defaultImage}
              />
              <div
                {...getRootProps({
                  role: 'button',
                  className:
                    'flex cursor-pointer flex-col items-center gap-2 rounded-lg border-2 border-dashed px-3 py-7 text-center text-sm ' +
                    (isDragActive
                      ? 'border-[#a33e16] bg-[#fff0e3]'
                      : 'bg-white hover:border-[#a33e16]'),
                })}
              >
                <ImagePlus className='size-7 text-[#a33e16]' />
                <span className='font-semibold text-[#a33e16]'>
                  {file ? 'Загрузка…' : 'Выбрать фото'}
                </span>
                <span className='text-muted-foreground'>
                  Или перетащите сюда изображение до 10 МБ
                </span>
              </div>
            </>
          ) : (
            <>
              <div className='relative mx-auto aspect-square w-full max-w-[min(320px,40dvh)] overflow-hidden rounded-lg bg-white'>
                <canvas
                  ref={canvas}
                  width={720}
                  height={720}
                  tabIndex={0}
                  aria-label='Кадрирование фото. Перемещайте фото стрелками.'
                  className='block size-full touch-none cursor-grab active:cursor-grabbing'
                  onPointerDown={(e) => {
                    const size = e.currentTarget.clientWidth
                    e.currentTarget.setPointerCapture(e.pointerId)
                    drag.current = {
                      id: e.pointerId,
                      x: e.clientX / size - crop.x,
                      y: e.clientY / size - crop.y,
                    }
                  }}
                  onLostPointerCapture={() => {
                    drag.current = null
                  }}
                  onPointerMove={(e) => {
                    if (drag.current?.id !== e.pointerId) return
                    const size = e.currentTarget.clientWidth
                    update({
                      x: e.clientX / size - drag.current.x,
                      y: e.clientY / size - drag.current.y,
                    })
                  }}
                  onKeyDown={(e) => {
                    const arrows: Record<string, [number, number]> = {
                      ArrowLeft: [-1, 0],
                      ArrowRight: [1, 0],
                      ArrowUp: [0, -1],
                      ArrowDown: [0, 1],
                    }
                    const delta = arrows[e.key]
                    if (!delta) return
                    e.preventDefault()
                    update({ x: crop.x + delta[0] * 0.02, y: crop.y + delta[1] * 0.02 })
                  }}
                />
                <div className='pointer-events-none absolute inset-1/3 border border-white/60 before:absolute before:-inset-y-full before:inset-x-0 before:border-x before:border-white/60 after:absolute after:inset-y-0 after:-inset-x-full after:border-y after:border-white/60' />
              </div>
              <label className='flex items-center gap-3 text-sm font-medium'>
                Масштаб
                <input
                  type='range'
                  min={1}
                  max={4}
                  step={0.01}
                  value={crop.zoom}
                  disabled={saving}
                  onChange={(e) => update({ zoom: Number(e.target.value) })}
                  className='min-w-0 flex-1 accent-[#a33e16]'
                />
                <span className='w-10 text-right'>{Math.round(crop.zoom * 100)}%</span>
              </label>
              <div className='flex flex-wrap items-center gap-2'>
                <Button
                  disabled={saving}
                  variant='outline'
                  size='icon'
                  aria-label='Повернуть на 90 градусов'
                  onClick={() =>
                    update({
                      turns: (crop.turns + 1) % 4,
                      x: -crop.y,
                      y: crop.x,
                      flipX: crop.flipY,
                      flipY: crop.flipX,
                    })
                  }
                >
                  <RotateCw />
                </Button>
                <Button
                  disabled={saving}
                  variant='outline'
                  size='icon'
                  aria-label='Отразить по горизонтали'
                  onClick={() => update({ flipX: -crop.flipX, x: -crop.x })}
                >
                  <FlipHorizontal />
                </Button>
                <Button
                  disabled={saving}
                  variant='outline'
                  size='icon'
                  aria-label='Отразить по вертикали'
                  onClick={() => update({ flipY: -crop.flipY, y: -crop.y })}
                >
                  <FlipVertical />
                </Button>
                <Button
                  disabled={saving}
                  variant='link'
                  className='ml-auto px-0 text-[#a33e16]'
                  onClick={open}
                >
                  Другое фото
                </Button>
              </div>
            </>
          )}
          {error && (
            <p role='alert' className='text-sm text-destructive'>
              {error}
            </p>
          )}
        </div>
        <footer className='flex flex-wrap justify-end gap-2 border-t p-4 sm:px-6'>
          <Button
            className='h-11 flex-1 sm:flex-none'
            variant='outline'
            disabled={saving}
            onClick={close}
          >
            Отмена
          </Button>
          <Button
            className='h-11 flex-1 bg-[#a33e16] hover:bg-[#873312] sm:flex-none'
            disabled={!image || saving}
            onClick={save}
          >
            {saving ? 'Сохранение…' : 'Сохранить фото'}
          </Button>
        </footer>
      </div>
    </Dialog>
  )
}

export function ProfileFormImage(props: Props) {
  const [open, setOpen] = useState(false)
  return (
    <div className='shrink-0'>
      <button type='button' aria-label='Изменить фото профиля' onClick={() => setOpen(true)}>
        <img
          alt=''
          src={props.photo || defaultImage}
          width={72}
          height={72}
          className='rounded-lg object-cover'
        />
      </button>
      {open && <PhotoDialog {...props} close={() => setOpen(false)} />}
    </div>
  )
}
