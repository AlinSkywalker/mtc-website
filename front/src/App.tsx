import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { LoginPage } from './pages/LoginPage'
import { RegistrationPage } from './pages/RegistrationPage'
import { MainLayout } from './components/MainLayout'
import { ProfilePage } from './pages/ProfilePage'
import { EventListPage } from './pages/EventListPage'
import { PublicEventPage } from './pages/PublicEventPage'
import { EventInfoPage } from './pages/EventInfoPage'
import { PublicMemberPage } from './pages/PublicMemberPage'
import { MemberInfoPage } from './pages/MemberInfoPage'
import { MemberListPage } from './pages/MemberListPage'
import { DictionaryPage } from './pages/DictionaryPage'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AuthProvider } from './components/AuthContext'
import CssBaseline from '@mui/material/CssBaseline'
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider'
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns'
import { ru } from 'date-fns/locale/ru'
import theme from './api/theme'
import { IconButton, ThemeProvider } from '@mui/material'
import { closeSnackbar, SnackbarProvider } from 'notistack'
import { PersonalDataConsentPage } from './pages/PersonalDataConsentPage'
import { ApplicationListPage } from './pages/ApplicationListPage'
import { ResetPasswordPage } from './pages/ResetPasswordPage'
import { MainPage } from './pages/MainPage'
import { BoardMembersPage } from './pages/BoardMembersPage'
import { RegionalOfficesPage } from './pages/RegionalOfficesPage'
import { CompanyCharterPage } from './pages/CompanyCharterPage'
import { MinutesOfMeetingPage } from './pages/MinutesOfMeetingPage'
import { MembershipPage } from './pages/MembershipPage'
import { MembershipApplicationListPage } from './pages/MembershipApplicationListPage'
import CloseIcon from '@mui/icons-material/Close'
import { PublicMembershipApplications } from './pages/PublicMembershipApplications'
import { NotFoundPage } from './pages/NotFoundPage'
import { ruRU } from '@mui/x-date-pickers/locales'
import { PublicRoute } from './routes/PublicRoute'
import { LoginRoute } from './routes/LoginRoute'
import { AdminRoute } from './routes/AdminRoute'
import { RequireAuth } from './routes/RequireAuth'
import { PrivateRoute } from './routes/PrivateRoute'
import { MemberRoute } from './routes/MemberRoute'
import { BoardMemberRoute } from './routes/BoardMemberRoute'
import { PublicApplicationsRoute } from './routes/PublicApplicationsRoute'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
    },
  },
})

const App = () => {
  return (
    <LocalizationProvider
      dateAdapter={AdapterDateFns}
      adapterLocale={ru}
      localeText={ruRU.components.MuiLocalizationProvider.defaultProps.localeText}
    >
      <QueryClientProvider client={queryClient}>
        <ThemeProvider theme={theme}>
          <SnackbarProvider
            action={(snackbarId) => (
              <IconButton
                aria-label='delete'
                onClick={() => closeSnackbar(snackbarId)}
                sx={{ color: 'white' }}
              >
                <CloseIcon />
              </IconButton>
            )}
          >
            <CssBaseline />
            <AuthProvider>
              <BrowserRouter>
                <Routes>
                  <Route
                    path='/'
                    element={
                      <PublicRoute>
                        <MainPage />
                      </PublicRoute>
                    }
                  />
                  <Route
                    path='/event'
                    element={
                      <PublicRoute>
                        <MainPage />
                      </PublicRoute>
                    }
                  />
                  <Route
                    path='/event/:id/*'
                    element={
                      <PublicRoute>
                        <PublicEventPage />
                      </PublicRoute>
                    }
                  />
                  <Route
                    path='/member/:id'
                    element={
                      <PrivateRoute>
                        <PublicMemberPage />
                      </PrivateRoute>
                    }
                  />
                  <Route
                    path='/crm/login'
                    element={
                      <LoginRoute>
                        <LoginPage />
                      </LoginRoute>
                    }
                  />
                  <Route
                    path='/crm/register'
                    element={
                      <LoginRoute>
                        <RegistrationPage />
                      </LoginRoute>
                    }
                  />
                  <Route
                    path='/crm/reset-password'
                    element={
                      <LoginRoute>
                        <ResetPasswordPage />
                      </LoginRoute>
                    }
                  />

                  <Route
                    path='/crm/event'
                    element={
                      <AdminRoute>
                        <EventListPage />
                      </AdminRoute>
                    }
                  />
                  <Route
                    path='/crm/event/:id/*'
                    element={
                      <RequireAuth>
                        <EventInfoPage />
                      </RequireAuth>
                    }
                  />
                  <Route
                    path='/crm/member'
                    element={
                      <AdminRoute>
                        <MemberListPage />
                      </AdminRoute>
                    }
                  />
                  <Route
                    path='/crm/member/:id'
                    element={
                      <AdminRoute>
                        <MemberInfoPage />
                      </AdminRoute>
                    }
                  />
                  <Route
                    path='/crm/dictionary'
                    element={
                      <AdminRoute>
                        <DictionaryPage />
                      </AdminRoute>
                    }
                  />
                  <Route
                    path='/crm/applications'
                    element={
                      <AdminRoute>
                        <ApplicationListPage />
                      </AdminRoute>
                    }
                  />
                  <Route
                    path='/crm/dictionary/:dictionaryType'
                    element={
                      <AdminRoute>
                        <DictionaryPage />
                      </AdminRoute>
                    }
                  />
                  <Route
                    path='/crm/profile'
                    element={
                      <PrivateRoute>
                        <ProfilePage />
                      </PrivateRoute>
                    }
                  />
                  <Route
                    path='/personalDataConsent'
                    element={
                      <PublicRoute>
                        <PersonalDataConsentPage />
                      </PublicRoute>
                    }
                  />
                  <Route
                    path='/boardMembers'
                    element={
                      <PublicRoute>
                        <BoardMembersPage />
                      </PublicRoute>
                    }
                  />
                  <Route
                    path='/regionalOffices'
                    element={
                      <PublicRoute>
                        <RegionalOfficesPage />
                      </PublicRoute>
                    }
                  />
                  <Route
                    path='/companyCharter'
                    element={
                      <PublicRoute>
                        <CompanyCharterPage />
                      </PublicRoute>
                    }
                  />
                  <Route
                    path='/minutesOfMeeting'
                    element={
                      <MemberRoute>
                        <MinutesOfMeetingPage />
                      </MemberRoute>
                    }
                  />
                  <Route
                    path='/crm/membership'
                    element={
                      <PrivateRoute>
                        <MembershipPage />
                      </PrivateRoute>
                    }
                  />
                  <Route
                    path='/membershipApplication'
                    element={
                      <BoardMemberRoute>
                        <PublicMembershipApplications />
                      </BoardMemberRoute>
                    }
                  />
                  <Route path='/applications' element={<PublicApplicationsRoute />} />
                  <Route
                    path='/crm/membershipApplication'
                    element={
                      <BoardMemberRoute>
                        <MembershipApplicationListPage />
                      </BoardMemberRoute>
                    }
                  />

                  <Route
                    path='*'
                    element={
                      <MainLayout publicNav>
                        <NotFoundPage />
                      </MainLayout>
                    }
                  />
                </Routes>
              </BrowserRouter>
            </AuthProvider>
          </SnackbarProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </LocalizationProvider>
  )
}

export default App
