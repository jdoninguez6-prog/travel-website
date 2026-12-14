import type { SigninData, SigninResponse, SignupData, User } from '../types/user'
import { API_URL } from './constants'
import { checkResponse } from './request'

function post<T>(path: string, body: SignupData | SigninData): Promise<T> {
  return fetch(`${API_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }).then((response) => checkResponse<T>(response))
}

export function signup(data: SignupData): Promise<User> {
  return post<User>('/signup', data)
}

export function signin(data: SigninData): Promise<SigninResponse> {
  return post<SigninResponse>('/signin', data)
}
