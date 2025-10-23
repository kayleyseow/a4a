import { Outlet } from 'react-router-dom'
import AppLayout from './layouts/AppLayout'
import { useState } from 'react'

function App() {
  const [pageTitle, setPageTitle] = useState('Page Prism')

  return (
    <AppLayout title={pageTitle}>
      <Outlet context={{ setPageTitle }} />
    </AppLayout>
  )
}

export default App
