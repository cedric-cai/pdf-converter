import { ReactNode } from 'react'

interface ContainerProps {
  children: ReactNode
}

export default function Container({ children }: ContainerProps) {
  return (
    <div className="min-h-screen pt-20 pb-12">
      {children}
    </div>
  )
}
