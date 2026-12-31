import type { ReactNode } from 'react'
import TopNav from './TopNav'
import Footer from './Footer'
import AssistantWidget from '../ui/AssistantWidget'

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-porcelain">
      <TopNav />
      {children}
      <Footer />
      <AssistantWidget />
    </div>
  )
}