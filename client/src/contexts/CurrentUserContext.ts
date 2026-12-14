import { createContext } from 'react'
import type { User } from '../types/user'

// null while nobody is logged in.
export const CurrentUserContext = createContext<User | null>(null)
