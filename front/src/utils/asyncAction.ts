import { enqueueSnackbar } from 'notistack'
import { SERVER_REQUEST_ERROR } from '../constants'

export function notifyRequestError() {
  enqueueSnackbar(SERVER_REQUEST_ERROR, { variant: 'error' })
}

export function handleAsync<Args extends unknown[]>(action: (...args: Args) => Promise<unknown>) {
  async function run(args: Args) {
    try {
      await action(...args)
    } catch {
      notifyRequestError()
    }
  }
  return (...args: Args) => void run(args)
}
