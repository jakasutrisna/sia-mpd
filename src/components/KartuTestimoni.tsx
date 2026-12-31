import type { Testimoni } from '@/src/utils/testimoni'

export default function KartuTestimoni({
  testimoni,
  foto,
  prodi,
  className = 'rounded-xl border border-gray-200 p-5 shadow-sm sm:p-6',
  children,
}: {
  testimoni: Testimoni
  foto?: string
  prodi?: React.ReactNode
  className?: string
  children?: React.ReactNode
}) {
  return (
    <article className={`bg-white ${className}`}>
      <div className="flex items-center gap-4">
        {foto ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={foto} alt="" loading="lazy" className="size-20 shrink-0 rounded-full bg-gray-100 object-cover sm:size-24" />
        ) : (
          <div aria-hidden="true" className="flex size-20 shrink-0 items-center justify-center rounded-full bg-blue-100 text-2xl font-bold text-blue-800 sm:size-24">
            {testimoni.nama.charAt(0).toUpperCase()}
          </div>
        )}
        <div className="min-w-0 wrap-anywhere">
          <h2 className="text-lg font-bold text-slate-900">{testimoni.nama}</h2>
          <p className="text-sm text-slate-600">Lulusan {testimoni.tahun_lulus}{prodi && <>, {prodi}</>}</p>
          <p className="text-sm text-slate-600">{testimoni.jabatan} - {testimoni.perusahaan}</p>
        </div>
      </div>
      <p className="mt-5 leading-relaxed whitespace-pre-line text-slate-700 wrap-anywhere sm:text-justify">{testimoni.isi}</p>
      {children}
    </article>
  )
}
