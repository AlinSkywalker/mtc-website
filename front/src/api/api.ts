import axios, { AxiosError, InternalAxiosRequestConfig, AxiosResponse } from 'axios'

const instance = axios.create({
  timeout: 30000,
})

instance.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`
  }
  return config
})

instance.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      window.location.href = '/crm/login'
      localStorage.removeItem('token')
    }
    if (error.response?.status === 500) {
      return Promise.reject(error)
    }
    return Promise.reject(error)
  },
)

export default instance
