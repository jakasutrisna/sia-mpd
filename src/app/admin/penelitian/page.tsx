import DataTridharma from '@/src/components/DataTridharma'
import { simpanPenelitian } from '@/src/actions/penelitian'

export default function PenelitianPage() {
  return (
    <DataTridharma
      tabel="penelitian"
      judul="Data Penelitian"
      keterangan="Catatan penelitian dan skripsi beserta ketua atau pembimbing dan anggotanya."
      labelJudul="Judul Penelitian"
      simpan={simpanPenelitian}
    />
  )
}
