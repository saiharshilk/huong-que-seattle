import { LazyMotion, domAnimation, MotionConfig } from 'motion/react'
import { lazy, Suspense } from 'react'
import { LangProvider } from './lib/lang'
import { posterMode } from './lib/capabilities'
import { MobileActionBar, Nav, NoticeBanner } from './components/Header'
import { Hero } from './components/Hero'
import { Favorites } from './components/Favorites'
import { About, Footer, MenuBoard, Reviews, Visit } from './components/Sections'

const PosterStage = lazy(() => import('./components/PosterStage'))

export default function App() {
  const poster = posterMode()
  if (poster) {
    return (
      <Suspense fallback={null}>
        <PosterStage which={poster} />
      </Suspense>
    )
  }
  return (
    <LangProvider>
      <LazyMotion features={domAnimation} strict>
        <MotionConfig reducedMotion="user">
          <NoticeBanner />
          <Nav />
          <main id="main">
            <Hero />
            <Favorites />
            <MenuBoard />
            <About />
            <Reviews />
            <Visit />
          </main>
          <Footer />
          <MobileActionBar />
        </MotionConfig>
      </LazyMotion>
    </LangProvider>
  )
}
