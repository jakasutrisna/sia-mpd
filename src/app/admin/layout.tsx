import Link from 'next/link'
import { logout } from '@/src/actions/auth'
import AutoLogout from '@/src/components/AutoLogout'
import AksesDitolak from '@/src/components/AksesDitolak'
import PeranProvider from '@/src/components/PeranProvider'
import ProdiProvider, { PilihProdiAktif } from '@/src/components/ProdiProvider'
import { bolehUbahData } from '@/src/utils/peran'
import { ambilAkun } from '@/src/utils/peranServer'
import { ambilProdi } from '@/src/utils/prodiServer'

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // Ambil akun yang sedang login beserta perannya
  const { user, peran } = await ambilAkun()
  const bolehUbah = bolehUbahData(peran)
  const { listProdi, aktif } = await ambilProdi()

  return (
    <ProdiProvider listProdi={listProdi} aktif={aktif}>
    <div className="flex min-h-screen bg-gray-100 text-black">
      {/* 🟢 Pasang Auto Logout Listener (Contoh: 15 Menit Idle) */}
      <AutoLogout timeoutMinutes={30} />
      {/* 1. SIDEBAR NAVIGASI KIRI */}
      <aside className="w-64 bg-slate-900 text-white flex flex-col justify-between shrink-0 min-h-screen">
        <div>
          {/* Logo / Title Aplikasi */}
          <div className="p-5 border-b border-slate-800">
            <h2 className="text-xl font-bold tracking-wide text-white">SI-AKADEMIK</h2>
            <p className="text-xs text-slate-400 mt-0.5">Admin Control Panel</p>
          </div>

          {/* List Menu Navigasi */}
          {peran && (
          <nav className="p-4 space-y-1 text-sm font-medium">
            <Link
              href="/admin"
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-slate-800 transition-colors text-slate-200"
            >
              <span>📊</span> Dashboard
            </Link>

            <div className="pt-2 pb-1 px-3 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Master Data
            </div>

            {/* 🟢 Menu Baru: Master Fakultas */}
            <Link
              href="/admin/master/fakultas"
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-slate-800 transition-colors text-slate-200"
            >
              <span>🏛️</span> Fakultas
            </Link>

            <Link
              href="/admin/master/prodi"
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-slate-800 transition-colors text-slate-200"
            >
              <span>🎓</span> Program Studi
            </Link>

            <Link
              href="/admin/dosen"
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-slate-800 transition-colors text-slate-200"
            >
              <span>👨‍🏫</span> Data Dosen
            </Link>

            <Link
              href="/admin/mahasiswa"
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-slate-800 transition-colors text-slate-200"
            >
              <span>🧑‍🎓</span> Data Mahasiswa
            </Link>

            <Link
              href="/admin/matakuliah"
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-slate-800 transition-colors text-slate-200"
            >
              <span>📚</span> Mata Kuliah
            </Link>

            <Link
              href="/admin/kelas"
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-slate-800 transition-colors text-slate-200"
            >
              <span>🏫</span> Data Kelas
            </Link>

            <div className="pt-2 pb-1 px-3 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Tridharma
            </div>

            <Link
              href="/admin/penelitian"
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-slate-800 transition-colors text-slate-200"
            >
              <span>🔬</span> Penelitian
            </Link>

            <Link
              href="/admin/pkm"
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-slate-800 transition-colors text-slate-200"
            >
              <span>🤝</span> PKM
            </Link>

            {/* Menu khusus akun yang boleh mengubah data */}
            {bolehUbah && (
            <>
            <div className="pt-2 pb-1 px-3 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Publikasi
            </div>

            <Link
              href="/admin/berita"
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-slate-800 transition-colors text-slate-200"
            >
              <span>📰</span> Berita
            </Link>

            <Link
              href="/admin/testimoni"
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-slate-800 transition-colors text-slate-200"
            >
              <span>💬</span> Testimoni Alumni
            </Link>

            <div className="pt-2 pb-1 px-3 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Pengaturan
            </div>

            <Link
              href="/admin/users"
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-slate-800 transition-colors text-slate-200"
            >
              <span>👥</span> Manajemen User
            </Link>
            </>
            )}
          </nav>
          )}
        </div>

        {/* Footer Sidebar */}
        <div className="p-4 border-t border-slate-800 text-xs text-slate-500 text-center">
          © 2026 Sistem Akademik v1.0
        </div>
      </aside>

      {/* 2. AREA UTAMA (NAVBAR ATAS & CONTENT) */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* NAVBAR ATAS */}
        <header className="h-16 bg-white border-b border-gray-200 px-8 flex items-center justify-between sticky top-0 z-40 shadow-sm">
          {peran && listProdi.length > 0 ? (
            <PilihProdiAktif />
          ) : (
            <div className="text-sm font-medium text-gray-500">
              Selamat datang di Panel Pengelolaan Sistem Akademik
            </div>
          )}

          {/* Profil User Login & Tombol Logout */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3 border-r pr-4 border-gray-200">
              <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-sm">
                {user?.email?.charAt(0).toUpperCase() || 'A'}
              </div>
              <div className="text-left">
                <p className="text-sm font-bold text-gray-800 leading-none">
                  {user?.email?.split('@')[0]}
                </p>
                <p className="text-xs text-gray-500 mt-1">{user?.email}</p>
                <p className="text-[11px] font-bold text-blue-700 mt-0.5">{peran ?? 'Belum punya role'}</p>
              </div>
            </div>

            <form action={logout}>
              <button
                type="submit"
                className="bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all"
              >
                Logout 🚪
              </button>
            </form>
          </div>
        </header>

        {/* ISI HALAMAN DINAMIS */}
        <main className="flex-1 p-8 overflow-y-auto">
          {peran ? (
            <PeranProvider peran={peran}>{children}</PeranProvider>
          ) : (
            <AksesDitolak judul="Akun belum punya role">
              Login berhasil, tetapi akun ini belum diberi hak akses. Minta ADMIN menambahkan email Anda di menu Manajemen User.
            </AksesDitolak>
          )}
        </main>
      </div>
    </div>
    </ProdiProvider>
  )
}