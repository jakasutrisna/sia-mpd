import AksesDitolak from '@/src/components/AksesDitolak'
import { bolehUbahData } from '@/src/utils/peran'
import { ambilAkun } from '@/src/utils/peranServer'

export default async function KhususAdminLayout({ children }: { children: React.ReactNode }) {
  const { peran } = await ambilAkun()
  if (!bolehUbahData(peran)) {
    return <AksesDitolak judul="Khusus ADMIN">Halaman ini hanya bisa dibuka oleh akun dengan role ADMIN.</AksesDitolak>
  }
  return children
}
