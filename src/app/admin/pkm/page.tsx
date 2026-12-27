import DataTridharma from '@/src/components/DataTridharma'
import { simpanPkm } from '@/src/actions/pkm'

export default function PkmPage() {
  return (
    <DataTridharma
      tabel="pkm"
      judul="Data PKM"
      keterangan="Catatan pengabdian kepada masyarakat beserta ketua atau pembimbing dan anggotanya."
      labelJudul="Judul PKM"
      simpan={simpanPkm}
    />
  )
}
