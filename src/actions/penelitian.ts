'use server'

import { simpanTridharma } from '@/src/utils/simpanTridharma'

export async function simpanPenelitian(formData: FormData) {
  return simpanTridharma('penelitian', formData)
}
