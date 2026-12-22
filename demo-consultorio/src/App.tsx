import { useCallback, useEffect, useState } from 'react'
import { AdminPanel } from './components/AdminPanel'
import { BookingWizard } from './components/BookingWizard'
import { ConfigPanel } from './components/ConfigPanel'
import { Footer } from './components/Footer'
import { Hero } from './components/Hero'
import { Insurance } from './components/Insurance'
import { Navbar } from './components/Navbar'
import { Specialties } from './components/Specialties'
import { Team } from './components/Team'
import { DemoProvider } from './context/DemoContext'
import { useDemo } from './context/demoState'

function DemoApp() {
  const { config, preset, adminMode } = useDemo()
  const [view, setView] = useState<'public' | 'admin'>('public')

  useEffect(() => {
    if (!adminMode && view === 'admin') setView('public')
  }, [adminMode, view])
  const [preselectedTreatmentId, setPreselectedTreatmentId] = useState<string | null>(null)

  useEffect(() => {
    document.title = `${config.centerName} | Sitio Web`
    const meta = document.querySelector('meta[name="description"]')
    if (meta) meta.setAttribute('content', `${config.centerName} · ${config.address}. Reservá tu turno online.`)
  }, [config.centerName, config.address])

  const scrollToSection = useCallback((sectionId: string) => {
    const element = document.getElementById(sectionId)
    element?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [])

  const handleNavigate = useCallback(
    (sectionId: string) => {
      if (view === 'admin') {
        setView('public')
        window.setTimeout(() => scrollToSection(sectionId), 80)
      } else {
        scrollToSection(sectionId)
      }
    },
    [view, scrollToSection],
  )

  const handleOpenAdmin = useCallback(() => {
    setView('admin')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const handleSelectTreatment = useCallback(
    (treatmentId: string) => {
      setPreselectedTreatmentId(treatmentId)
      handleNavigate('turnos')
    },
    [handleNavigate],
  )

  const handlePreselectedHandled = useCallback(() => {
    setPreselectedTreatmentId(null)
  }, [])

  return (
    <div className="min-h-screen bg-white">
      <Navbar view={view} onNavigate={handleNavigate} onOpenAdmin={handleOpenAdmin} />

      {view === 'admin' ? (
        <AdminPanel onBackToSite={() => handleNavigate('inicio')} />
      ) : (
        <main>
          <Hero onBook={() => handleNavigate('turnos')} />
          <Specialties onSelectTreatment={handleSelectTreatment} />
          <Insurance />
          <Team />
          <BookingWizard
            preselectedTreatmentId={preselectedTreatmentId}
            onPreselectedHandled={handlePreselectedHandled}
          />
        </main>
      )}

      <Footer />
      <ConfigPanel />

      <span className="sr-only">Rubro actual: {preset.label}</span>
    </div>
  )
}

export default function App() {
  return (
    <DemoProvider>
      <DemoApp />
    </DemoProvider>
  )
}
