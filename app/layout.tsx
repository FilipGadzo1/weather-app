import type { Metadata } from 'next'
import { Outfit, Playfair_Display } from 'next/font/google'
import './globals.css'
import { MotionProvider } from '@/components/motion/MotionProvider'

const outfit = Outfit({ subsets: ['latin'], variable: '--font-outfit' })
const playfair = Playfair_Display({ subsets: ['latin'], variable: '--font-playfair', style: ['normal', 'italic'] })

export const metadata: Metadata = {
  title: 'Skye — Weather & Activities',
  description: 'Real-time weather with AI-powered activity suggestions',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // Tessera theme scope: Skye is dark-only, blue (lapis) accent on a navy (slate) surface.
    <html lang="en" className="dark" data-primary="lapis" data-surface="slate">
      <body className={`${outfit.variable} ${playfair.variable} font-sans antialiased`}>
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  )
}
