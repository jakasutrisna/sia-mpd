import { Poppins } from 'next/font/google'
import MenuPublik from '@/src/components/MenuPublik'

const poppins = Poppins({ subsets: ['latin'], weight: ['400', '500', '600', '700', '800'] })

// Menu, huruf, dan kaki halaman yang sama untuk halaman depan dan semua halaman /public.
// Menu dan kaki halaman tidak tampil saat halaman disematkan lewat iframe.
export default function KerangkaPublik({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${poppins.className} flex flex-1 flex-col text-arang`}>
      <MenuPublik />
      {children}
      <footer className="latar-pola embed:hidden">
        <p className="mx-auto w-full max-w-6xl border-t border-white/15 px-5 py-10 text-center text-sm text-white sm:px-8">
          SI-AKADEMIK, Sistem Informasi Akademik
        </p>
      </footer>
    </div>
  )
}
