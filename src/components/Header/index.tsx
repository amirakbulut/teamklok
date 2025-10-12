import { GlobalOrderMonitor } from '@/components/admin/GlobalOrderMonitor'
import { QueryProvider } from '@/providers/QueryProvider'
import React from 'react'

const Header: React.FC = () => {
  return (
    <QueryProvider>
      <GlobalOrderMonitor />
    </QueryProvider>
  )
}

export default Header
