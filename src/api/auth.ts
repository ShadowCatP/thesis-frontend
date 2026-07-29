import { useMutation } from '@tanstack/react-query'
import { apiFetch } from './client'

export type LoginPayload = {
  email: string
  password: string
}

export type AuthResponse = {
  accessToken: string
  refreshToken: string
}

export const login = (payload: LoginPayload) => {
  return apiFetch<AuthResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export const useLogin = () => {
  return useMutation({ mutationFn: login })
}
