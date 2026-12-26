"use client"

import { createContext, useContext } from 'react'
import { bolehUbahData, type Peran } from '@/src/utils/peran'

const PeranContext = createContext<Peran | null>(null)

export default function PeranProvider({ peran, children }: { peran: Peran | null; children: React.ReactNode }) {
  return <PeranContext.Provider value={peran}>{children}</PeranContext.Provider>
}

export function useBolehUbah() {
  return bolehUbahData(useContext(PeranContext))
}
