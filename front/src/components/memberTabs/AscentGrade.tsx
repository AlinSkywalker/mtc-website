const grades: Record<string, string> = {
  '1Б': 'bg-[#c8ecdd] text-[#17604b]',
  '2А': 'bg-[#ebf4ff] text-[#254e9d]',
  '2Б': 'bg-[#cfdfff] text-[#254e9d]',
  '3А': 'bg-[#f4eeff] text-[#57388f]',
  '3Б': 'bg-[#e5d6ff] text-[#57388f]',
  '4А': 'bg-[#fff2e4] text-[#963b00]',
  '4Б': 'bg-[#ffddc2] text-[#963b00]',
  '5А': 'bg-[#fdedef] text-[#9c243e]',
  '5Б': 'bg-[#f7ccd2] text-[#9c243e]',
  '6А': 'bg-[#e9edf2] text-[#293345]',
  '6Б': 'bg-[#414d61] text-white',
}

export function Grade({ code }: { code?: string | null }) {
  if (!code) return <>—</>
  return (
    <span
      className={`inline-block shrink-0 rounded px-[7px] py-0.5 text-xs leading-[17px] font-semibold ${grades[code] || 'bg-accent'}`}
    >
      {code}
    </span>
  )
}
