import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Vector Playground - Splitters, Search, Embeddings & Vector DBs',
  description: 'Interactive playground for exploring text splitters, vector search strategies, embedding model comparisons, and vector database comparisons.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}

