import React, { useState, useEffect, useRef, useCallback, lazy, Suspense } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './BetaChannel.css';
import { BetaNavbar } from './ui/BetaNavbar';
import { BetaWireframeLoader } from './ui/BetaWireframeLoader';
import TechText from './ui/TechText';
import { BetaHero } from './sections/BetaHero';
import { BetaFooter } from './sections/BetaFooter';

gsap.registerPlugin(ScrollTrigger);

const BetaAbout = lazy(() => import('./sections/BetaAbout').then((m) => ({ default: m.BetaAbout })));
const BetaEngineering = lazy(() => import('./sections/BetaEngineering').then((m) => ({ default: m.BetaEngineering })));
const BetaCreative = lazy(() => import('./sections/BetaCreative').then((m) => ({ default: m.BetaCreative })));
const BetaExperience = lazy(() => import('./sections/BetaExperience').then((m) => ({ default: m.BetaExperience })));
const BetaSkills = lazy(() => import('./sections/BetaSkills').then((m) => ({ default: m.BetaSkills })));
const BetaProcess = lazy(() => import('./sections/BetaProcess').then((m) => ({ default: m.BetaProcess })));
const BetaTimeline = lazy(() => import('./sections/BetaTimeline').then((m) => ({ default: m.BetaTimeline })));
const BetaSocialProof = lazy(() => import('./sections/BetaSocialProof').then((m) => ({ default: m.BetaSocialProof })));
const BetaContact = lazy(() => import('./sections/BetaContact').then((m) => ({ default: m.BetaContact })));

const SECTION_IDS = [
  'about',
  'works',
  'creative',
  'experience',
  'skills',
  'process',
  'timeline',
  'recognition',
  'contact'
];

function EditorialSection({ id, index, topic, titleWhite, titleOrange, paper = false, children }) {
  const fullTitle = `${titleWhite} ${titleOrange}`.toUpperCase();
  return (
    <section
      id={id}
      className={`ed-section ${paper ? 'ed-section--paper' : ''}`}
      style={{ scrollMarginTop: '84px', overflow: 'hidden' }}
    >
      <div className="ed-reg-mark" aria-hidden="true" />
      <div className="beta-container">
        <div
          className="ed-reveal-header"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))',
            gap: '20px',
            alignItems: 'end',
            marginBottom: 'clamp(32px, 6vw, 72px)'
          }}
        >
          <div style={{ width: '100%' }}>
            <span className="beta-mono-label" style={{ display: 'block', marginBottom: '6px' }}>
              {`${index} // ${topic}`}
            </span>
            <h2 className="sr-only">{fullTitle}</h2>
            <div style={{ width: '100%', height: 'clamp(76px, 11vw, 140px)', position: 'relative' }}>
              <TechText
                text={fullTitle}
                fontFamily="Syne, sans-serif"
                fontWeight={800}
                fontSize={96}
                letterSpacing={-0.04}
                align="left"
                color="currentColor"
                accentColor="var(--beta-orange)"
                reveal="letter"
                dashLength={4}
                dashGap={2}
                specks={15}
                intro="none"
                introDuration={2}
                clickKick
                guides={false}
              />
            </div>
          </div>
        </div>

        <Suspense fallback={<BetaWireframeLoader rows={3} />}>
          {children}
        </Suspense>
      </div>
    </section>
  );
}

export default function BetaChannelExperience() {
  const [isLightMode, setIsLightMode] = useState(() => {
    try {
      return localStorage.getItem('beta-theme') === 'light';
    } catch {
      return false;
    }
  });

  const rootRef = useRef(null);
  const progressBarRef = useRef(null);
  const navSweepRef = useRef(null);
  const cursorDotRef = useRef(null);
  const cursorRingRef = useRef(null);

  const handleToggleTheme = () => {
    setIsLightMode((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('beta-theme', next ? 'light' : 'dark');
      } catch { }
      return next;
    });
  };

  const scrollToSection = useCallback((id) => {
    const aliasMap = {
      projects: 'works',
      myworks: 'works',
      photography: 'creative',
      designs: 'creative',
      achievements: 'recognition',
      testimonials: 'recognition',
      trusted: 'recognition',
      methodology: 'process'
    };
    const normalized = (id || '').toLowerCase().trim();
    if (normalized === 'hero') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const mapped = aliasMap[normalized] || normalized;
    if (!SECTION_IDS.includes(mapped)) return;

    const el = document.getElementById(mapped);
    if (el) {
      if (navSweepRef.current) {
        gsap.fromTo(
          navSweepRef.current,
          { scaleX: 0, opacity: 1, transformOrigin: 'left center' },
          {
            scaleX: 1,
            duration: 0.32,
            ease: 'expo.out',
            onComplete: () => {
              if (!navSweepRef.current) return;
              gsap.to(navSweepRef.current, {
                scaleX: 0,
                opacity: 0,
                transformOrigin: 'right center',
                duration: 0.28,
                ease: 'power2.in'
              });
            }
          }
        );
      }
      const top = el.getBoundingClientRect().top + window.scrollY - 76;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    }
  }, []);

  useEffect(() => {
    const onOpenSection = (e) => {
      const targetId = e?.detail?.id;
      if (targetId) scrollToSection(targetId);
    };
    window.addEventListener('beta:open-section', onOpenSection);
    return () => window.removeEventListener('beta:open-section', onOpenSection);
  }, [scrollToSection]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Juan Mora-style GSAP ScrollTrigger Choreography + Magnetic Studio Cursor
  useEffect(() => {
    if (!rootRef.current) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    // Magnetic studio cursor + velocity stretch + click shockwave (desktop mouse)
    const dot = cursorDotRef.current;
    const ring = cursorRingRef.current;
    let onPointerMove;
    let onPointerOver;
    let onPointerLeave;
    let onClickRipple;

    if (dot && ring && window.matchMedia('(pointer: fine)').matches) {
      const dotX = gsap.quickTo(dot, 'left', { duration: 0.08, ease: 'power3.out' });
      const dotY = gsap.quickTo(dot, 'top', { duration: 0.08, ease: 'power3.out' });
      const ringX = gsap.quickTo(ring, 'left', { duration: 0.26, ease: 'power3.out' });
      const ringY = gsap.quickTo(ring, 'top', { duration: 0.26, ease: 'power3.out' });
      const ringScaleX = gsap.quickTo(ring, 'scaleX', { duration: 0.22, ease: 'power2.out' });
      const ringScaleY = gsap.quickTo(ring, 'scaleY', { duration: 0.22, ease: 'power2.out' });
      let lastX = 0;
      let lastY = 0;

      onPointerMove = (e) => {
        dot.style.opacity = '1';
        ring.style.opacity = '1';
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        lastX = e.clientX;
        lastY = e.clientY;
        const speed = Math.min(28, Math.hypot(dx, dy));
        const stretch = 1 + speed * 0.014;
        const squash = 1 - speed * 0.006;

        dotX(e.clientX);
        dotY(e.clientY);
        ringX(e.clientX);
        ringY(e.clientY);
        ringScaleX(stretch);
        ringScaleY(squash);
      };

      onPointerOver = (e) => {
        const interactive = e.target?.closest?.('a, button, .ed-work-row, [role="button"]');
        if (interactive) {
          ring.classList.add('is-hovering');
        } else {
          ring.classList.remove('is-hovering');
        }
      };

      onPointerLeave = () => {
        dot.style.opacity = '0';
        ring.style.opacity = '0';
      };

      onClickRipple = (e) => {
        const ripple = document.createElement('div');
        ripple.className = 'ed-click-ripple';
        ripple.style.left = `${e.clientX}px`;
        ripple.style.top = `${e.clientY}px`;
        document.body.appendChild(ripple);
        gsap.fromTo(
          ripple,
          { scale: 0.2, opacity: 0.85 },
          {
            scale: 2.6,
            opacity: 0,
            duration: 0.55,
            ease: 'power3.out',
            onComplete: () => ripple.remove()
          }
        );
      };

      window.addEventListener('pointermove', onPointerMove, { passive: true });
      window.addEventListener('pointerover', onPointerOver, { passive: true });
      window.addEventListener('click', onClickRipple, { passive: true });
      document.addEventListener('mouseleave', onPointerLeave);
    }

    // Global GSAP Magnetic Pull + Press Squish on all .beta-btn & interactive pills
    const onBtnMove = (e) => {
      const btn = e.target?.closest?.('.beta-btn, .ed-magnetic-btn');
      if (!btn) return;
      const r = btn.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width - 0.5) * 12;
      const y = ((e.clientY - r.top) / r.height - 0.5) * 8;
      gsap.to(btn, { x, y, duration: 0.25, ease: 'power2.out', overwrite: 'auto' });
    };

    const onBtnOut = (e) => {
      const btn = e.target?.closest?.('.beta-btn, .ed-magnetic-btn');
      if (!btn) return;
      if (e.relatedTarget && btn.contains(e.relatedTarget)) return;
      gsap.to(btn, { x: 0, y: 0, scale: 1, duration: 0.5, ease: 'elastic.out(1, 0.4)', overwrite: 'auto' });
    };

    const onBtnDown = (e) => {
      const btn = e.target?.closest?.('.beta-btn, .ed-magnetic-btn');
      if (!btn) return;
      gsap.to(btn, { scale: 0.94, duration: 0.12, ease: 'power2.out', overwrite: 'auto' });
    };

    const onBtnUp = (e) => {
      const btn = e.target?.closest?.('.beta-btn, .ed-magnetic-btn');
      if (!btn) return;
      gsap.to(btn, { scale: 1, duration: 0.35, ease: 'back.out(2.4)', overwrite: 'auto' });
    };

    if (window.matchMedia('(pointer: fine)').matches) {
      document.addEventListener('mousemove', onBtnMove, { passive: true });
      document.addEventListener('mouseout', onBtnOut, { passive: true });
      document.addEventListener('pointerdown', onBtnDown, { passive: true });
      document.addEventListener('pointerup', onBtnUp, { passive: true });
    }

    const isMobile = typeof window !== 'undefined' && window.innerWidth <= 768;

    const ctx = gsap.context(() => {
      // 1. Top reading progress bar
      if (progressBarRef.current) {
        gsap.to(progressBarRef.current, {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: document.documentElement,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.2
          }
        });
      }

      // 2. Blur-to-sharp intro for every section header (lightweight single-shot on mobile, 3D+blur on desktop)
      gsap.utils.toArray('.ed-reveal-header').forEach((header) => {
        gsap.fromTo(
          header,
          isMobile
            ? { y: 24, filter: 'blur(7px)', opacity: 0 }
            : { y: 72, rotateX: 16, skewY: 3, filter: 'blur(16px)', opacity: 0, transformPerspective: 1000 },
          {
            y: 0,
            rotateX: 0,
            skewY: 0,
            filter: 'blur(0px)',
            opacity: 1,
            duration: isMobile ? 0.55 : 0.9,
            force3D: true,
            ease: 'power3.out',
            clearProps: 'transform,opacity,filter',
            scrollTrigger: {
              trigger: header,
              start: 'top 90%',
              once: true
            }
          }
        );
      });

      // 2b. Blur-to-sharp intro for all inner headings (h2, h3, work titles)
      ScrollTrigger.batch('.ed-section h2:not(.beta-display-h1), .ed-section h3, .ed-work-title', {
        start: 'top 92%',
        once: true,
        onEnter: (batch) => {
          gsap.fromTo(
            batch,
            { y: 20, filter: isMobile ? 'blur(6px)' : 'blur(12px)', opacity: 0 },
            {
              y: 0,
              filter: 'blur(0px)',
              opacity: 1,
              duration: isMobile ? 0.5 : 0.75,
              stagger: 0.05,
              force3D: true,
              ease: 'power3.out',
              clearProps: 'transform,opacity,filter'
            }
          );
        }
      });

      // 2c. Lightweight text-based GSAP: subtle tracking pull + optical scroll prominence + eyebrow decode + paragraph glide
      gsap.utils.toArray('.ed-reveal-header .beta-display-h1').forEach((title) => {
        gsap.fromTo(
          title,
          { letterSpacing: '0.01em' },
          {
            letterSpacing: '-0.035em',
            duration: 0.75,
            ease: 'power3.out',
            clearProps: 'letterSpacing',
            scrollTrigger: { trigger: title, start: 'top 90%', once: true }
          }
        );

        if (!isMobile) {
          gsap.fromTo(
            title,
            { scale: 0.98 },
            {
              scale: 1,
              force3D: true,
              ease: 'none',
              scrollTrigger: {
                trigger: title,
                start: 'top 85%',
                end: 'top 35%',
                scrub: 0.4
              }
            }
          );
        }
      });

      const DECODE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/';
      gsap.utils.toArray('.ed-section .beta-mono-label').forEach((label) => {
        const finalText = label.textContent || '';
        if (!finalText.trim()) return;
        const state = { p: 0 };
        gsap.to(state, {
          p: 1,
          duration: 0.5,
          ease: 'power2.out',
          scrollTrigger: { trigger: label, start: 'top 92%', once: true },
          onUpdate: () => {
            const revealed = Math.floor(state.p * finalText.length);
            let out = '';
            for (let i = 0; i < finalText.length; i++) {
              const ch = finalText[i];
              if (i < revealed || ch === ' ') {
                out += ch;
              } else {
                out += DECODE_CHARS[(i * 7 + revealed) % DECODE_CHARS.length];
              }
            }
            label.textContent = out;
          },
          onComplete: () => {
            label.textContent = finalText;
          }
        });
      });

      ScrollTrigger.batch('.ed-section p:not(.ed-about-para)', {
        start: 'top 94%',
        once: true,
        onEnter: (batch) => {
          gsap.fromTo(
            batch,
            { y: 14, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.55,
              stagger: 0.04,
              force3D: true,
              ease: 'power2.out',
              clearProps: 'transform,opacity'
            }
          );
        }
      });

      // Desktop-only heavy scrubbed 3D depth & velocity FX (keeps mobile 60fps with zero hang)
      if (!isMobile) {
        gsap.utils.toArray('.ed-section > .beta-container').forEach((container) => {
          gsap.fromTo(
            container,
            { z: -90, rotateX: 7, scale: 0.95, opacity: 0.78, transformPerspective: 1200, transformOrigin: 'center top' },
            {
              z: 0,
              rotateX: 0,
              scale: 1,
              opacity: 1,
              force3D: true,
              ease: 'none',
              scrollTrigger: {
                trigger: container.parentElement,
                start: 'top 94%',
                end: 'top 38%',
                scrub: 0.55
              }
            }
          );
        });

        gsap.utils.toArray('.ed-reg-mark').forEach((mark) => {
          gsap.to(mark, {
            rotation: 360,
            scale: 1.25,
            ease: 'none',
            scrollTrigger: {
              trigger: mark.parentElement,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.45
            }
          });
        });

        gsap.to('.ed-ambient-blur', {
          yPercent: 45,
          xPercent: -25,
          scale: 1.25,
          ease: 'none',
          scrollTrigger: {
            trigger: document.documentElement,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 1.2
          }
        });

        const workRows = gsap.utils.toArray('.ed-work-row');
        if (workRows.length > 0) {
          const skewSetter = gsap.quickTo(workRows, 'skewY', { duration: 0.35, ease: 'power3.out' });
          ScrollTrigger.create({
            trigger: document.documentElement,
            start: 'top top',
            end: 'bottom bottom',
            onUpdate: (self) => {
              const skew = Math.max(-3.5, Math.min(3.5, self.getVelocity() / -350));
              skewSetter(skew);
            }
          });
        }
      }

      // 3. Batched staggered entrance (lightweight on mobile, 3D on desktop)
      ScrollTrigger.batch('.beta-experience-row, .beta-skill-item, .beta-timeline-item, #process .beta-split-asymmetric > div, #process [style*="grid-template-columns"] > div, #recognition [style*="grid-template-columns"] > div, #contact [style*="grid-template-columns"] > div', {
        start: 'top 92%',
        once: true,
        onEnter: (batch) => {
          gsap.fromTo(
            batch,
            isMobile
              ? { y: 24, opacity: 0 }
              : { y: 44, z: -55, rotateX: -12, opacity: 0, transformPerspective: 1000, transformOrigin: 'center top' },
            {
              y: 0,
              z: 0,
              rotateX: 0,
              opacity: 1,
              duration: isMobile ? 0.55 : 0.8,
              stagger: 0.05,
              force3D: true,
              ease: 'power3.out',
              clearProps: 'transform,opacity'
            }
          );
        }
      });
    }, rootRef);

    // One-time delayed refresh after initial lazy sections settle (NO MutationObserver loop)
    const refreshTimer = setTimeout(() => ScrollTrigger.refresh(), 1200);

    return () => {
      clearTimeout(refreshTimer);
      ctx.revert();
      if (onPointerMove) window.removeEventListener('pointermove', onPointerMove);
      if (onPointerOver) window.removeEventListener('pointerover', onPointerOver);
      if (onClickRipple) window.removeEventListener('click', onClickRipple);
      if (onPointerLeave) document.removeEventListener('mouseleave', onPointerLeave);
      document.removeEventListener('mousemove', onBtnMove);
      document.removeEventListener('mouseout', onBtnOut);
      document.removeEventListener('pointerdown', onBtnDown);
      document.removeEventListener('pointerup', onBtnUp);
    };
  }, []);

  return (
    <div
      ref={rootRef}
      className={`beta-root ${isLightMode ? 'beta-theme-light' : ''}`}
    >
      <div className="ed-film-grain" aria-hidden="true" />
      <div className="ed-ambient-blur" aria-hidden="true" />
      <div ref={progressBarRef} className="ed-scroll-progress" aria-hidden="true" />
      <div ref={navSweepRef} className="ed-nav-sweep" aria-hidden="true" />
      <div ref={cursorDotRef} className="ed-cursor-dot" aria-hidden="true" />
      <div ref={cursorRingRef} className="ed-cursor-ring" aria-hidden="true" />

      <BetaNavbar
        onToggleTheme={handleToggleTheme}
        isLightMode={isLightMode}
        onSelectSection={scrollToSection}
      />

      <main>
        <BetaHero onOpenSection={scrollToSection} isLightMode={isLightMode} />

        <EditorialSection
          id="about"
          index="01"
          topic="IDENTITY"
          titleWhite="About"
          titleOrange="Me."
        >
          <BetaAbout embedded />
        </EditorialSection>

        <EditorialSection
          id="works"
          index="02"
          topic="SELECTED ARCHIVE"
          titleWhite="Featured"
          titleOrange="Works."
        >
          <BetaEngineering embedded />
        </EditorialSection>

        <EditorialSection
          id="creative"
          index="03"
          topic="VISUAL DIRECTION"
          titleWhite="Photography &"
          titleOrange="Design."
        >
          <BetaCreative embedded />
        </EditorialSection>

        <EditorialSection
          id="experience"
          index="04"
          topic="TRAJECTORY"
          titleWhite="Leadership &"
          titleOrange="Roles."
        >
          <BetaExperience embedded />
        </EditorialSection>

        <EditorialSection
          id="skills"
          index="05"
          topic="CAPABILITIES"
          titleWhite="Tools &"
          titleOrange="Craft."
        >
          <BetaSkills embedded />
        </EditorialSection>

        <EditorialSection
          id="process"
          index="06"
          topic="METHODOLOGY"
          titleWhite="How Work"
          titleOrange="Runs."
        >
          <BetaProcess embedded />
        </EditorialSection>

        <EditorialSection
          id="timeline"
          index="07"
          topic="CHRONOLOGY"
          titleWhite="The"
          titleOrange="Journey."
        >
          <BetaTimeline embedded />
        </EditorialSection>

        <EditorialSection
          id="recognition"
          index="08"
          topic="ENDORSEMENTS"
          titleWhite="Verified"
          titleOrange="Impact."
        >
          <BetaSocialProof embedded />
        </EditorialSection>

        <EditorialSection
          id="contact"
          index="09"
          topic="CORRESPONDENCE"
          titleWhite="Start a"
          titleOrange="Dialogue."
        >
          <BetaContact embedded />
        </EditorialSection>
      </main>

      <BetaFooter onSelectSection={scrollToSection} />
    </div>
  );
}
