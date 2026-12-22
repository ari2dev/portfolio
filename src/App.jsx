import { MotionConfig } from 'framer-motion'
import ProgressRail from './components/ProgressRail'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import About from './components/About'
import Projects from './components/Projects'
import TechUniverse from './components/TechUniverse'
import Journey from './components/Journey'
import Footer from './components/Footer'
import CommandPalette from './components/CommandPalette'
import QuickView from './components/QuickView'
import Preloader from './components/Preloader'
import { LangProvider } from './hooks/useLang'
import { UIProvider, useCalm } from './hooks/useUI'
import useSpotlight from './hooks/useSpotlight'

// Con el interruptor "pausar animaciones" (o prefers-reduced-motion) toda la
// web pasa a modo tranquilo: Framer Motion deja de animar transformaciones.
function Shell() {
  const calm = useCalm()
  useSpotlight(!calm)
  return (
    <MotionConfig reducedMotion={calm ? 'always' : 'never'}>
      <Preloader />
      <ProgressRail />
      <Navbar />
      <main className="relative z-10">
        <Hero />
        <About />
        <Projects />
        <TechUniverse />
        <Journey />
      </main>
      <Footer />
      <CommandPalette />
      <QuickView />
    </MotionConfig>
  )
}

export default function App() {
  return (
    <LangProvider>
      <UIProvider>
        <Shell />
      </UIProvider>
    </LangProvider>
  )
}
