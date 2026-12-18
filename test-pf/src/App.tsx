// /* src/App.tsx - Main application component */
// import { useEffect } from 'react'
// import { useTheme } from '@hooks/useTheme'
// import { useLenisGsap } from '@hooks/useLenisGsap'
// import { usePortfolioAnimations } from '@hooks/usePortfolioAnimations'
// import { Navbar } from './components/Navbar'
// import { Hero } from './components/Hero'
// import { Statement } from './sections/Statement'
// import { SelectedProjects } from './sections/SelectedProjects'
// import { Skills } from './sections/Skills'
// import { Experience } from './sections/Experience'
// import { About } from './sections/About'
// import { Contact } from './sections/Contact'
// import { portfolioData } from './data/portfolio'
// import { ErrorBoundary } from './components/ErrorBoundary'
// import { SpaceTrail } from './components/SpaceTrail'

// function App() {
//   const { theme, setTheme } = useTheme()

//   // Single Lenis + GSAP ScrollTrigger ticker sync
//   useLenisGsap()

//   // Site-wide GSAP choreography (progress bar, hero entrance, reveals, counters)
//   usePortfolioAnimations()

//   useEffect(() => {
//     // Restore the saved theme only - dark obsidian is always the default,
//     // the system prefers-color-scheme never flips it on its own
//     const savedTheme = localStorage.getItem('theme')
//     if (savedTheme) {
//       setTheme(savedTheme as 'light' | 'dark')
//     }
//   }, [setTheme])

//   return (
//     <ErrorBoundary>
//       <div className="min-h-screen bg-[var(--bg-dark)] text-[var(--ink-dark)] transition-colors duration-500">
//         {/* Razor-thin scroll progress hairline */}
//         <div
//           data-progress-bar
//           className="fixed top-0 left-0 right-0 h-[2px] bg-[#FF4400] z-[60] origin-left pointer-events-none"
//           style={{ transform: 'scaleX(0)' }}
//           aria-hidden="true"
//         />

//         {/* Cosmic dust & wind trail following the pointer (site-wide, self-contained) */}
//         <SpaceTrail />

//         <Navbar theme={theme} setTheme={setTheme} />

//         <main>
//           <Hero data={portfolioData} />
//           <Statement data={portfolioData} />
//           <SelectedProjects data={portfolioData} />
//           <Skills data={portfolioData} />
//           <Experience data={portfolioData} />
//           <About data={portfolioData} />
//           <Contact data={portfolioData} />
//         </main>
//       </div>
//     </ErrorBoundary>
//   )
// }

// export default App

/* src/App.tsx - Orion Nebula Portfolio */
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

function App() {
  const { theme, setTheme } = useTheme()

  // Single Lenis + GSAP ScrollTrigger ticker sync
  useLenisGsap()

  // Site-wide GSAP choreography
  usePortfolioAnimations()

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-[var(--bg-dark)] text-[var(--ink-dark)] transition-colors duration-500">
        {/* Razor-thin Orion scroll progress bar */}
        <div
          data-progress-bar
          className="fixed top-0 left-0 right-0 h-[2px] z-[60] origin-left pointer-events-none"
          style={{
            transform: 'scaleX(0)',
            background: 'linear-gradient(90deg, #E84C6F 0%, #64B5F6 60%, #EAF6FF 100%)',
          }}
          aria-hidden="true"
        />

        {/* Cosmic dust & wind trail */}
        <SpaceTrail />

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