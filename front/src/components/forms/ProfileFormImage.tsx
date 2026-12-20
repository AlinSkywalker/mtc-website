import { useState } from 'react'
import defaultImage from '../../assets/default_profile.jpg'
import { type Props, PhotoDialog } from './ProfilePhotoDialog'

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
