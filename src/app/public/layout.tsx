import MenuPublik from '@/src/components/MenuPublik'

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <MenuPublik />
      {children}
    </>
  )
}
