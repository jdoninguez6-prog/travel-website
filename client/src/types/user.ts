export interface User {
  _id: string
  email: string
  name: string
}

export interface SignupData {
  name: string
  email: string
  password: string
}

export interface SigninData {
  email: string
  password: string
}

export interface SigninResponse {
  token: string
  user: User
}

// What the auth pages pass to each other through the router.
export interface AuthLocationState {
  from?: string
  email?: string
}
