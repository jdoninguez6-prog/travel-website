import { REQUEST_ERROR_MESSAGE } from './constants'

// Error that keeps the HTTP status and the message sent by our API.
export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

function readMessage(data: unknown): string | null {
  if (typeof data === 'object' && data !== null && 'message' in data) {
    return typeof data.message === 'string' ? data.message : null
  }

  return null
}

export function checkResponse<T>(response: Response): Promise<T> {
  return response
    .json()
    .catch(() => null)
    .then((data: unknown) => {
      if (response.ok) {
        return data as T
      }

      throw new ApiError(response.status, readMessage(data) ?? `Error ${response.status}`)
    })
}

// Text for the UI: the API message, or a generic one for network problems.
export function getErrorMessage(error: unknown): string {
  return error instanceof ApiError ? error.message : REQUEST_ERROR_MESSAGE
}
