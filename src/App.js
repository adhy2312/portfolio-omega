import React, { useState, useEffect, useRef, Suspense, lazy } from 'react';
import { ScrollTrigger } from './hooks/useGSAPAnimations';
import './index.css';
import './modes/BetaMode.css';
import { client } from './sanity';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import { BetaSplashLoader } from './components/beta/ui/BetaSplashLoader';
import EasterEggOverlay from './components/EasterEggOverlay';
import { StoryProvider } from './contexts/StoryContext';
import { ConsciousnessProvider, useConsciousness } from './contexts/ConsciousnessContext';
import { SiteModeProvider, useSiteMode } from './contexts/SiteModeContext';
// LiquidFilterDef removed — SVG displacement map was causing global hover distortion & GPU drain
import { useSolarLighting } from './hooks/useSolarLighting';
import ErrorBoundary from './components/ErrorBoundary';
import { useHybridMotion } from './hooks/useHybridMotion';
import { initSpecularSheen } from './utils/specularSheen';

// Lazy load heavy components
const StatsBento = lazy(() => import('./components/StatsBento'));
const BetaChannelExperience = lazy(() => import('./components/beta/BetaChannelExperience'));
const NotFoundTerminal = lazy(() => import('./components/NotFoundTerminal'));

// const CreativeLab = lazy(() => import('./components/CreativeLab'));

// Export dictionary of imports for ML Prefetching
const dynamicImports = {
  About: () => import('./components/About'),
  Skills: () => import('./components/Skills'),
  Experience: () => import('./components/Experience'),
  NeuralMap: () => import('./components/NeuralMap'),
  Timeline: () => import('./components/Timeline'),
  DigitalScars: () => import('./components/DigitalScars'),
  Photography: () => import('./components/Photography'),
  MyWorks: () => import('./components/MyWorks'),
  Achievements: () => import('./components/Achievements'),
  Testimonials: () => import('./components/Testimonials'),
  TrustedBy: () => import('./components/TrustedBy'),
  Contact: () => import('./components/Contact'),
  Footer: () => import('./components/Footer'),
  CallToAction: () => import('./components/CallToAction'),
  ScrollProgress: () => import('./components/ScrollProgress'),
  ZipGame: () => import('./components/ZipGame'),
  TicTacToe: () => import('./components/TicTacToe'),
  SnakeGame: () => import('./components/SnakeGame'),
  GamesHub: () => import('./components/GamesHub'),
  StackVisualizer: () => import('./components/StackVisualizer'),
  StatsBento: () => import('./components/StatsBento'),

  KineticMarquee: () => import('./components/motion/KineticMarquee'),
  CustomCursor: () => import('./components/motion/CustomCursor'),
  ZAxisTunnel: () => import('./components/motion/ZAxisTunnel'),
  ScrollCanvasSequence: () => import('./components/ScrollCanvasSequence')
};

// Wrap dictionary into React.lazy
const About = lazy(dynamicImports.About);
const Skills = lazy(dynamicImports.Skills);
const Experience = lazy(dynamicImports.Experience);
const NeuralMap = lazy(dynamicImports.NeuralMap);
const Timeline = lazy(dynamicImports.Timeline);
const DigitalScars = lazy(dynamicImports.DigitalScars);
const Photography = lazy(dynamicImports.Photography);
const MyWorks = lazy(dynamicImports.MyWorks);
const Achievements = lazy(dynamicImports.Achievements);
const TrustedBy = lazy(dynamicImports.TrustedBy);
const Testimonials = lazy(dynamicImports.Testimonials);
const Contact = lazy(dynamicImports.Contact);
const Footer = lazy(dynamicImports.Footer);
const CallToAction = lazy(dynamicImports.CallToAction);
const ZipGame = lazy(dynamicImports.ZipGame);
const TicTacToe = lazy(dynamicImports.TicTacToe);
const SnakeGame = lazy(dynamicImports.SnakeGame);
const GamesHub = lazy(dynamicImports.GamesHub);
const StackVisualizer = lazy(dynamicImports.StackVisualizer);
const KineticMarquee = lazy(dynamicImports.KineticMarquee);
// const ScrollCanvasSequence = lazy(dynamicImports.ScrollCanvasSequence);

// ML Prefetch Listener (Predictive Pre-Computation)
if (typeof window !== 'undefined') {
  window.addEventListener('ml-prefetch', (e) => {
    const target = e.detail?.target;
    if (target && dynamicImports[target]) {
      // Proactively call the import() promise to load the bundle 
      // into browser cache before React Suspense hits it.
      dynamicImports[target]();
    }
    if (target === 'Photography' || target === 'GamesHub') {
      import('./components/GamesHub');
      import('./components/SnakeGame');
    } else if (target === 'Contact' || target === 'Hero') {
      import('./components/GravityWell');
    }
  });
}

const SANITY_COMPONENT_MAP = {
  about: About,
  skillCategory: Skills,
  statsBento: StatsBento,
  neuralMap: NeuralMap,
  experience: Experience,
  projectListSection: MyWorks,
  timelineSection: Timeline,
  photographySection: Photography,
  achievementsSection: Achievements,
  trustedBySection: TrustedBy,
  testimonialsSection: Testimonials,
  digitalScarsSection: DigitalScars,
  callToActionSection: CallToAction,
  contact: Contact,
  contactSection: Contact,
  stackVisualizerSection: StackVisualizer,
  kineticMarqueeSection: KineticMarquee,
  footerSection: Footer
};

function LazySection({ name, className = "section-container", visualOptions = {}, children }) {
  const ref = React.useRef();
  const { setActiveSection } = useConsciousness();
  const { isSectionVisible } = useSiteMode();

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setActiveSection(name);
        }
      },
      { rootMargin: '-10% 0px -50% 0px' }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [name, setActiveSection]);

  // Mode-aware: hide sections not relevant to current mode
  if (!isSectionVisible(name) || visualOptions?.isHidden) return null;

  const dynamicStyle = {};
  if (visualOptions?.paddingTop && visualOptions.paddingTop !== 'auto') dynamicStyle.paddingTop = visualOptions.paddingTop;
  if (visualOptions?.paddingBottom && visualOptions.paddingBottom !== 'auto') dynamicStyle.paddingBottom = visualOptions.paddingBottom;
  if (visualOptions?.backgroundColor) dynamicStyle.backgroundColor = visualOptions.backgroundColor;
  if (visualOptions?.contentAlignment) dynamicStyle.textAlign = visualOptions.contentAlignment;

  return (
    <div ref={ref} className={className} data-xray="[SYSTEM: RENDERED]" style={dynamicStyle}>
      <Suspense fallback={<div className="lazy-loading-skeleton" style={{ minHeight: '200px', height: 'auto' }} />}>
        {children}
      </Suspense>
    </div>
  );
}

function AppContent() {
  const { mode } = useSiteMode();
  useSolarLighting();
  const [activeGame, setActiveGame] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pageData, setPageData] = useState(null);

  useEffect(() => {
    if (mode === 'beta' || pageData) return;
    // Fetch Page Builder content only when non-beta mode needs it
    const fetchPage = async () => {
      try {
        const query = `*[_type == "page" && slug.current == "home"][0]{
          sections[] {
            ...,
            _type == "reference" => @->,
            _type != "reference" => @
          }
        }`;
        const data = await client.fetch(query);
        if (data && data.sections) {
          setPageData(data);
        }
      } catch (err) {
        console.error("Error fetching page builder data", err);
      }
    };
    fetchPage();
  }, [mode, pageData]);
  const [activeEgg, setActiveEgg] = useState(null);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

  // Initialize unified physics engine
  useHybridMotion();

  // Late Night Loneliness Mode
  const hour = new Date().getHours();
  const isLateNight = hour < 5 || hour >= 23;

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);

    // Initialize Apple-style specular card sheen engine
    initSpecularSheen();

    // applyGlobalEluteEffect removed — was causing layout thrash and SVG filter GPU drain
    const eluteEffectKiller = null;

    // Spotlight Engine: Removed for performance. 
    // Global document.body.style.setProperty triggers massive layout thrashing.

    let roTimeout;
    const ro = new ResizeObserver(() => {
      clearTimeout(roTimeout);
      roTimeout = setTimeout(() => {
        ScrollTrigger.refresh();
      }, 200);
    });
    ro.observe(document.body);

    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener('resize', handleResize);

    // launch-ttt event (from logo 3-click easter egg)
    const handleLaunch = () => setActiveGame('gameshub');
    window.addEventListener('launch-ttt', handleLaunch);

    // ML Persona-driven Behavioral Adaptation
    const handlePersona = (e) => {
      const { persona, confidence } = e.detail || {};
      if (persona === 'Developer') {
        import('./components/StackVisualizer');
        // Snappy, fast transitions for developers
        document.documentElement.style.setProperty('--transition-bounce', '0.2s cubic-bezier(0.2, 0, 0, 1)');
      } else if (persona === 'Creator') {
        import('./components/Photography');
        // Cinematic, slow transitions for creators
        document.documentElement.style.setProperty('--transition-bounce', '0.6s cubic-bezier(0.4, 0, 0.2, 1)');
      }
      document.documentElement.setAttribute('data-persona', persona);
      console.log(`[ML_ENGINE] Persona identified: ${persona} (Confidence: ${confidence})`);
    };
    window.addEventListener('persona-shift', handlePersona);

    // AI "Ghost in the Machine" Command Execution
    const handleAiCommand = (e) => {
      const { type, value } = e.detail || {};
      console.log(`[Ghost In The Machine] Executing Command: ${type}:${value}`);
      
      if (type === 'MODE') {
        const modes = ['default', 'normal', 'recruiter', 'expert', 'photographer', 'experimental', 'beta'];
        if (modes.includes(value)) {
          window.dispatchEvent(new CustomEvent('switch-mode-direct', { detail: value }));
        }
      } else if (type === 'SEED') {
        window.dispatchEvent(new CustomEvent('force-seed-growth'));
      } else if (type === 'THEME') {
        if (value === 'dark') document.body.classList.add('dark-theme-override');
        if (value === 'light') document.body.classList.remove('dark-theme-override');
      } else if (type === 'SCROLL' || type === 'FOCUS') {
        const targetKey = (value || '').toLowerCase();
        const selectorMap = {
          hero: '#hero, .hero-section',
          about: '#about, .about-section',
          skills: '#skills, .skills-section',
          works: '#works, .projects-section, .my-works-section',
          projects: '#projects, .projects-section, .my-works-section',
          timeline: '#timeline, .timeline-section',
          achievements: '#achievements, .stats-bento, .achievements-section',
          photography: '#photography, .photography-section',
          contact: '#contact, .contact-section'
        };
        const selector = selectorMap[targetKey] || `#${targetKey}`;
        const targetEl = document.querySelector(selector);
        if (targetEl) {
          targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      } else if (type === 'EGG') {
        triggerEgg(value, 2000);
      }
    };
    window.addEventListener('ai-command', handleAiCommand);

    const isEditableTarget = (target) => {
      if (!target) return false;
      const tag = target.tagName;
      return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || Boolean(target.isContentEditable);
    };

    // Konami code → barrel roll
    const konami = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
    let ki = 0;
    const keydownHandler = (e) => {
      if (isEditableTarget(e.target)) return;
      if (e.key === konami[ki]) {
        ki++;
        if (ki === konami.length) {
          triggerEgg('barrelroll', 1800);
          ki = 0;
        }
      } else { ki = 0; }
    };
    window.addEventListener('keydown', keydownHandler);

    // Generic egg trigger — detail is { name, duration }
    const eggHandler = (e) => {
      const name = e.detail?.name ?? e.detail;
      const duration = e.detail?.duration ?? (name === 'matrix' ? 8000 : name === 'party' ? 6000 : name === 'barrelroll' ? 1800 : name === 'thanos' ? 15000 : 4000);
      triggerEgg(name, duration);
    };
    window.addEventListener('trigger-egg', eggHandler);

    // 2. Hacker Decode Reveal (Removed: setInterval causing layout thrashing)

    // 3. Console Easter Egg
    console.log(`
    █████╗ ██████╗ ██╗  ██╗██╗
   ██╔══██╗██╔══██╗██║  ██║╚██╗
   ███████║██║  ██║███████║ ╚██╗
   ██╔══██║██║  ██║██╔══██║ ██╔╝
   ██║  ██║██████╔╝██║  ██║██╔╝
   ╚═╝  ╚═╝╚═════╝ ╚═╝  ╚═╝╚═╝
   "Building digital architecture."
    `);

    return () => {
      ro.disconnect();
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('launch-ttt', handleLaunch);
      window.removeEventListener('persona-shift', handlePersona);
      window.removeEventListener('ai-command', handleAiCommand);
      window.removeEventListener('keydown', keydownHandler);
      window.removeEventListener('trigger-egg', eggHandler);
      eluteEffectKiller && eluteEffectKiller();
      ScrollTrigger.getAll().forEach(t => t.kill());
    };
  }, []);

  useEffect(() => {
    if (!loading) {
      window.__adhyBooted = true;
      window.dispatchEvent(new CustomEvent('system-boot'));
      if (!window.location.hash) {
        window.scrollTo(0, 0);
        requestAnimationFrame(() => window.scrollTo(0, 0));
      }
      const bootTimer = setTimeout(() => {
        if (!window.location.hash) {
          window.scrollTo(0, 0);
        }
        ScrollTrigger.refresh();
      }, 100);
      return () => clearTimeout(bootTimer);
    }
  }, [loading]);

  const eggTimerRef = useRef(null);
  const triggerEgg = (name, duration = 5000) => {
    setActiveEgg(name);
    if (eggTimerRef.current) clearTimeout(eggTimerRef.current);
    eggTimerRef.current = setTimeout(() => setActiveEgg(null), duration);
  };

  /* ══════════════════════════════════════════════════════════════════
     DEFAULT EXPERIENCE (Modern Swiss Redesign)
     OG Legacy & Experimental Lab remain accessible via SiteModeSwitcher
     ══════════════════════════════════════════════════════════════════ */
  if (mode === 'beta') {
    return (
      <>
        <BetaSplashLoader onDone={() => setLoading(false)} />
        <Suspense
          fallback={
            <div
              aria-hidden="true"
              style={{
                minHeight: '100vh',
                background:
                  typeof window !== 'undefined' && localStorage.getItem('beta-theme') === 'light'
                    ? '#f5f2eb'
                    : '#0f0f10'
              }}
            />
          }
        >
          <BetaChannelExperience />
        </Suspense>
      </>
    );
  }

  return (
    <>
      <BetaSplashLoader onDone={() => setLoading(false)} />

      <Navbar />

      <div className={`App ${activeEgg ? `egg-${activeEgg}` : ''} ${isLateNight ? 'late-night-mode' : ''}`}>
        <Hero />

        {/* Lazy load sections ONLY when near viewport to save LCP/FCP */}
        {pageData && pageData.sections && pageData.sections.length > 0 ? (
          pageData.sections.map((section, index) => {
            if (section._type === 'hero') return null;
            const Component = SANITY_COMPONENT_MAP[section._type];
            if (!Component) return null;
            return (
              <LazySection 
                key={section._id || index} 
                name={section._type} 
                className={section._type === 'kineticMarqueeSection' || section._type === 'footerSection' ? 'lazy-section-auto' : 'section-container'}
                visualOptions={section.visualOptions}
              >
                <Component data={section} />
              </LazySection>
            );
          })
        ) : (
          <>
            <LazySection name="About"><About /></LazySection>
            <LazySection name="Skills"><Skills /></LazySection>
            <LazySection name="StatsBento"><StatsBento /></LazySection>
            <LazySection name="Experience"><Experience /></LazySection>
            <LazySection name="MyWorks"><MyWorks /></LazySection>
            <LazySection name="Timeline"><Timeline /></LazySection>
            <LazySection name="Photography"><Photography /></LazySection>
            <LazySection name="Achievements"><Achievements /></LazySection>
            <LazySection name="TrustedBy"><TrustedBy /></LazySection>
            <LazySection name="Testimonials"><Testimonials /></LazySection>
            <LazySection name="DigitalScars"><DigitalScars /></LazySection>
            <LazySection name="CallToAction"><CallToAction /></LazySection>
            <LazySection name="Contact"><Contact /></LazySection>
            <LazySection name="StackVisualizer"><StackVisualizer /></LazySection>
            <LazySection name="KineticMarquee" className="lazy-section-auto"><KineticMarquee /></LazySection>
            <LazySection name="Footer" className="lazy-section-auto"><Footer /></LazySection>
          </>
        )}

      </div>

      {/* Easter egg overlay — outside Suspense so it is never hidden by a fallback */}
      <EasterEggOverlay egg={activeEgg} />

      {/* Easter egg games — wrapped in Suspense */}
      <Suspense fallback={null}>
        {activeGame === 'gameshub' && <GamesHub onClose={() => setActiveGame(null)} />}
        {activeGame === 'tictactoe' && !isMobile && <TicTacToe onClose={() => setActiveGame(null)} />}
        {activeGame === 'zip' && isMobile && <ZipGame onClose={() => setActiveGame(null)} />}
        {activeGame === 'snake' && <SnakeGame onClose={() => setActiveGame(null)} />}
      </Suspense>

    </>
  );
}

function App() {
  const checkIsNotFound = () => {
    if (typeof window === 'undefined') return false;
    const p = (window.location.pathname || '/').toLowerCase();
    if (p === '/' || p === '' || p === '/index.html') return false;
    return true;
  };

  const [isNotFound, setIsNotFound] = useState(checkIsNotFound);

  useEffect(() => {
    const handleLocationChange = () => {
      setIsNotFound(checkIsNotFound());
    };

    window.addEventListener('popstate', handleLocationChange);
    window.addEventListener('hashchange', handleLocationChange);

    return () => {
      window.removeEventListener('popstate', handleLocationChange);
      window.removeEventListener('hashchange', handleLocationChange);
    };
  }, []);

  if (isNotFound) {
    return (
      <ErrorBoundary>
        <Suspense fallback={<div style={{ minHeight: '100vh', background: '#0b0e16' }} />}>
          <NotFoundTerminal
            path={typeof window !== 'undefined' ? window.location.pathname : '/unknown'}
            onGoHome={() => {
              try { window.history.pushState({}, '', '/'); } catch {}
              setIsNotFound(false);
            }}
          />
        </Suspense>
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      <SiteModeProvider>
        <ConsciousnessProvider>
          <StoryProvider>
            <AppContent />
          </StoryProvider>
        </ConsciousnessProvider>
      </SiteModeProvider>
    </ErrorBoundary>
  );
}

export default App;
