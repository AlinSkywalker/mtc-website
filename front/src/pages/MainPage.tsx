import { MainPageEventListTable } from '../components/eventTabs/tables/MainPageEventListTable'

export const MainPage = () => (
  <div className='club bg-background'>
    <main className='mx-auto min-h-[40vh] max-w-4xl px-4 py-14 md:px-6 md:py-20'>
      <MainPageEventListTable />
    </main>
    <footer className='border-t'>
      <div className='mx-auto max-w-6xl px-4 py-8 text-sm text-muted-foreground md:px-6'>
        © {new Date().getFullYear()} Центр альпинистской подготовки
      </div>
    </footer>
  </div>
)
