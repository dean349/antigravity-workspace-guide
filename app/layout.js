import { Inter, JetBrains_Mono } from 'next/font/google'
import './globals.css'
import DevToolbar from '../components/DevToolbar'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono', weight: ['400','500'] })

export const metadata = {
  title: 'Antigravity Workspace Setup Guide',
  description: 'The intelligent skill selection system for Antigravity IDE. 32 always-on skills across 3 layers.',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${mono.variable}`}>
        {children}
        <DevToolbar />
      </body>
    </html>
  )
}
