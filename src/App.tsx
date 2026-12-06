import { useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { CaveBackdrop } from './components/CaveBackdrop';
import { Footer } from './components/Footer';
import { GlassFilters } from './components/GlassFilters';
import { Header } from './components/Header';
import { Preloader } from './components/Preloader';
import { PageTransitionProvider } from './components/TransitionLink';
import { initGlassPointer } from './lib/glassPointer';
import { hasSeenPreloader } from './lib/navigation';
import { initSmoothScroll } from './lib/smoothScroll';
import { About } from './pages/About';
import { CloudLink } from './pages/CloudLink';
import { Contact } from './pages/Contact';
import { Home } from './pages/Home';
import { Swapna } from './pages/Swapna';

function AppShell() {
  const { pathname } = useLocation();
  const isHome = pathname === '/';

  const [showPreloader, setShowPreloader] = useState(() => !hasSeenPreloader());
  const [introStarted, setIntroStarted] = useState(() => hasSeenPreloader() || !isHome);
  const [frame0Ready, setFrame0Ready] = useState(() => !isHome);

  useEffect(() => {
    const cleanupPointer = initGlassPointer();
    const cleanupScroll = initSmoothScroll();
    return () => {
      cleanupPointer();
      cleanupScroll();
    };
  }, []);

  // If user starts on an inner route, preloader doesn't wait on Home's frame 0
  useEffect(() => {
    if (!isHome) {
      setFrame0Ready(true);
    }
  }, [isHome]);

  const handleFrame0Ready = useCallback(() => {
    setFrame0Ready(true);
  }, []);

  const handleIntroStart = useCallback(() => {
    setIntroStarted(true);
  }, []);

  const handlePreloaderDone = useCallback(() => {
    setShowPreloader(false);
  }, []);

  const backdropFrame = pathname.startsWith('/cloud-link')
    ? 112
    : pathname.startsWith('/swapna-sari-kuthi')
      ? 24
      : 48;

  const backdropVariant = pathname.startsWith('/swapna-sari-kuthi')
    ? 'swapna'
    : 'cloud';

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <GlassFilters />
      {!isHome && (
        <CaveBackdrop frameIndex={backdropFrame} variant={backdropVariant} />
      )}
      {showPreloader && (
        <Preloader
          readySignal={frame0Ready}
          onIntroStart={handleIntroStart}
          onDone={handlePreloaderDone}
        />
      )}
      <Header introStarted={introStarted} />
      <main id="main-content" style={{ position: 'relative', zIndex: 2 }}>
        <Routes>
          <Route
            path="/"
            element={<Home introStarted={introStarted} onFrame0Ready={handleFrame0Ready} />}
          />
          <Route path="/about" element={<About />} />
          <Route path="/cloud-link" element={<CloudLink />} />
          <Route path="/swapna-sari-kuthi" element={<Swapna />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <PageTransitionProvider>
        <AppShell />
      </PageTransitionProvider>
    </BrowserRouter>
  );
}

export default App;
