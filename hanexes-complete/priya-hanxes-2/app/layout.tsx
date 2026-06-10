import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'HaneXes - Sales Intelligence Platform',
  description: 'Enterprise SaaS platform for intelligent sales and lead management',
  icons: {
    icon: '/favicon.ico',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="bg-white text-black">
        {children}
      </body>
    </html>
  )
}
