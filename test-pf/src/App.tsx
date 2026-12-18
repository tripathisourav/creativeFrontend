import { useTheme } from '@hooks/useTheme'
import { useLenisGsap } from '@hooks/useLenisGsap'
import { usePortfolioAnimations } from '@hooks/usePortfolioAnimations'
import { Navbar } from './components/Navbar'
import { Hero } from './components/Hero'
import { Statement } from './sections/Statement'
import { SelectedProjects } from './sections/SelectedProjects'
import { Skills } from './sections/Skills'
import { Experience } from './sections/Experience'
import { About } from './sections/About'
import { Contact } from './sections/Contact'
import { portfolioData } from './data/portfolio'
import { ErrorBoundary } from './components/ErrorBoundary'
import { SpaceTrail } from './components/SpaceTrail'
import { Preloader } from './components/Preloader'
import { DepthHUD } from './components/DepthHUD.tsx'

function App() {
  const { theme, setTheme } = useTheme()

  // Single Lenis + GSAP ScrollTrigger ticker sync
  useLenisGsap()

  // Site-wide GSAP choreography
  usePortfolioAnimations()

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-[var(--bg-dark)] text-[var(--ink-dark)] transition-colors duration-500">
        {/* Cinematic iris-warp preloader */}
        <Preloader />

        {/* Subtle lightweight cosmic film grain */}
        <div className="cosmic-grain" aria-hidden="true" />

        {/* Glowing Celestial Cathedral scroll progress bar */}
        <div
          data-progress-bar
          className="fixed top-0 left-0 right-0 h-[2px] z-[60] origin-left pointer-events-none"
          style={{
            transform: 'scaleX(0)',
            background:
              'linear-gradient(90deg, #00D4AA 0%, #7B2FBE 45%, #FF006E 80%, #FFD700 100%)',
            boxShadow: '0 0 14px rgba(0, 212, 170, 0.7), 0 0 28px rgba(255, 0, 110, 0.45)',
          }}
          aria-hidden="true"
        />

        {/* Thicker glowing plasma ribbon + supernova click bursts */}
        <SpaceTrail />

        {/* Live right-side cosmic layer telemetry rail */}
        <DepthHUD />

        <Navbar theme={theme} setTheme={setTheme} />

        <main>
          <Hero data={portfolioData} />
          <Statement data={portfolioData} />
          <SelectedProjects data={portfolioData} />
          <Skills data={portfolioData} />
          <Experience data={portfolioData} />
          <About data={portfolioData} />
          <Contact data={portfolioData} />
        </main>
      </div>
    </ErrorBoundary>
  )
}

export default App