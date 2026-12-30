import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User } from './types'

interface Favorites {
  ids: number[]
  toggle: (id: number) => void
}

export const useFavorites = create<Favorites>()(
  persist(
    (set) => ({
      ids: [],
      toggle: (id) => set(({ ids }) => ({
        ids: ids.includes(id) ? ids.filter(item => item !== id) : [...ids, id]
      }))
    }),
    { name: 'lanka-favorites' }
  )
)

interface Account {
  user: User | null
  setUser: (user: User | null) => void
}

export const useAccount = create<Account>((set) => ({
  user: null,
  setUser: (user) => set({ user })
}))
