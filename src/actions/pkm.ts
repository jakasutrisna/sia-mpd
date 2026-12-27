'use server'

import { simpanTridharma } from '@/src/utils/simpanTridharma'

export async function simpanPkm(formData: FormData) {
  return simpanTridharma('pkm', formData)
}
