import { redirect } from 'next/navigation'

// Halaman gabungan sudah dipisah menjadi /admin/penelitian dan /admin/pkm.
// Alamat lama dipertahankan supaya tautan yang tersimpan tetap berfungsi.
export default function PkmPenelitianPage() {
  redirect('/admin/penelitian')
}
