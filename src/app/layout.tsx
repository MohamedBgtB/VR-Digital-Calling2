import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: "VR Digital Calling — AI Voice Agents for Qatar",
  description: 'Automate customer calls in Arabic & English with intelligent AI voice agents. Built for businesses in Qatar.',
  keywords: 'AI voice agent, Qatar, Arabic AI, customer service automation, AI phone',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
