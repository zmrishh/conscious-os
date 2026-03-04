import { Nav } from '@/components/Nav'
import { Toast } from '@/components/Toast'

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Nav />
      <Toast />
      <main className="pt-16 pb-8 min-h-screen">
        {children}
      </main>
    </>
  )
}
