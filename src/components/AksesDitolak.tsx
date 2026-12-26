export default function AksesDitolak({ judul, children }: { judul: string; children: React.ReactNode }) {
  return (
    <div className="p-8 max-w-3xl mx-auto text-black">
      <div className="bg-white p-6 shadow rounded-lg border border-gray-200 space-y-2">
        <h1 className="text-xl font-bold">{judul}</h1>
        <p className="text-sm text-gray-600">{children}</p>
      </div>
    </div>
  )
}
