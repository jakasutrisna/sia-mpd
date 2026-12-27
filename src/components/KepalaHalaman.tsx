// Judul besar di atas foto. Ruang di atasnya untuk menu, yang tidak ada saat halaman disematkan.
export default function KepalaHalaman({
  judul,
  atas,
  children,
  hurufBesar = true,
}: {
  judul: string
  atas?: React.ReactNode
  children?: React.ReactNode
  hurufBesar?: boolean
}) {
  return (
    <div className="bg-arang bg-[linear-gradient(rgb(31_39_43/0.5),rgb(31_39_43/0.5)),url('/template/heading-bg.jpg')] bg-cover bg-center px-5 pt-36 pb-16 text-center text-white sm:px-8 sm:pt-44 sm:pb-20 embed:py-10">
      {atas && <div className="mb-4 text-[15px] font-semibold">{atas}</div>}
      <h1
        className={`mx-auto max-w-4xl text-balance wrap-anywhere ${
          hurufBesar ? 'text-3xl font-extrabold tracking-wide uppercase sm:text-4xl' : 'text-2xl leading-snug font-bold sm:text-4xl sm:leading-tight'
        }`}
      >
        {judul}
      </h1>
      {children && <div className="mx-auto mt-4 max-w-xl leading-relaxed">{children}</div>}
    </div>
  )
}
