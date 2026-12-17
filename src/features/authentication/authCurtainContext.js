import { createContext, useContext } from 'react'

export const AuthCurtainContext = createContext(null)

export function useAuthCurtain() {
  return useContext(AuthCurtainContext)
}
