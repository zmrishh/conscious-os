import { Nav } from '@/components/Nav'
import { Toast } from '@/components/Toast'

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Nav />
      <Toast />
      <main style={{ paddingTop: '66px', paddingBottom: '32px', minHeight: '100vh' }}>
        {children}
      </main>
    </>
  )
}
