import React, { useLayoutEffect, useRef } from 'react';
import { FiArrowDownRight, FiArrowRight } from 'react-icons/fi';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useSanityQuery } from '../../../hooks/useSanityQuery';
import { useSiteMode } from '../../../contexts/SiteModeContext';
import HoloMosaic from '../ui/HoloMosaic';
import ScrambledText from '../ui/ScrambledText';

gsap.registerPlugin(ScrollTrigger);

const MARQUEE_TOKENS = [
  'B.TECH ECE @ MBCET',
  'MEDIA SECRETARY @ SENATE',
  'CO-FOUNDER @ FINANCE CLUB',
  'LEAD PHOTOGRAPHER @ FRAMES',
  'FULL-STACK & EMBEDDED AI',
  'TRIVANDRUM, IN'
];

// Sleek monochrome architectural shapes (4-segment cubic Bezier, identical command count)
const ARCHITECTURAL_SHAPES = [
  // Minimal Circle
  'M50,14 C70,14 86,30 86,50 C86,70 70,86 50,86 C30,86 14,70 14,50 C14,30 30,14 50,14 Z',
  // Minimal Rounded Square
  'M18,18 C40,18 60,18 82,18 C82,40 82,60 82,82 C60,82 40,82 18,82 C18,60 18,40 18,18 Z',
  // Minimal Vertical Pill
  'M34,10 C50,10 50,10 66,10 C66,38 66,62 66,90 C50,90 50,90 34,90 C34,62 34,38 34,10 Z',
  // Minimal Horizontal Bar
  'M10,34 C38,34 62,34 90,34 C90,50 90,50 90,66 C62,66 38,66 10,66 C10,50 10,50 10,34 Z'
];

// Stretched wide glyph-block silhouette the shapes morph into as they become letters
const STRETCHED_GLYPH =
  'M12,12 C40,12 60,12 88,12 C88,40 88,60 88,88 C60,88 40,88 12,88 C12,60 12,40 12,12 Z';

export function BetaHero({ onOpenSection, isLightMode = false }) {
  const { data: heroData } = useSanityQuery('*[_type == "hero"][0]');
  const { t } = useSiteMode();

  const heroRef = useRef(null);
  const line1Ref = useRef(null);
  const line2Ref = useRef(null);
  const ruleRef = useRef(null);
  const marqueeRef = useRef(null);
  const marqueeTweenRef = useRef(null);

  const name = heroData?.name || 'Adhithya Mohan';
  const nameParts = name.trim().split(' ');
  const firstName = (nameParts[0] || 'Adhithya').toUpperCase();
  const restName = (nameParts.slice(1).join(' ') || 'Mohan').toUpperCase();

  const role =
    heroData?.role ||
    t('hero.role', 'Media Secretary @ MBCET Senate · Co-Founder @ Finance Club · ECE Engineer');
  const bio =
    heroData?.bio ||
    t(
      'hero.bio',
      '3rd Year B.Tech ECE student at MBCET building resilient hardware systems, full-stack web architecture, and visual narratives.'
    );

  useLayoutEffect(() => {
    if (!heroRef.current) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const isMobile = typeof window !== 'undefined' && window.innerWidth <= 768;
    let onBootReveal;

    const ctx = gsap.context(() => {
      gsap.set('.ed-hero-char', {
        scaleX: 1.48,
        scaleY: 0.42,
        opacity: 0,
        transformOrigin: 'center center'
      });
      gsap.set('.ed-morph-shape', {
        scale: 0.4,
        opacity: 0,
        transformOrigin: 'center center'
      });
      gsap.set('.ed-hero-meta', { y: 18, opacity: 0 });
      if (ruleRef.current) {
        gsap.set(ruleRef.current, { scaleX: 0, transformOrigin: 'left center' });
      }

      const playEditorialReveal = () => {
        const tl = gsap.timeline({ delay: 0.06 });

        if (ruleRef.current) {
          tl.to(ruleRef.current, {
            scaleX: 1,
            duration: 0.9,
            ease: 'expo.inOut'
          });
        }

        // 1. Monochrome shapes appear cleanly
        tl.to(
          '.ed-morph-shape',
          {
            scale: 1,
            opacity: 1,
            duration: 0.36,
            stagger: 0.022,
            force3D: true,
            ease: 'power3.out'
          },
          0.05
        );

        // 2. Shapes stretch & morph their SVG path geometry into wide glyph silhouettes
        const shapePaths = gsap.utils.toArray('.ed-morph-path');
        shapePaths.forEach((pathEl, idx) => {
          tl.to(
            pathEl,
            {
              attr: { d: STRETCHED_GLYPH },
              duration: 0.34,
              ease: 'power3.inOut'
            },
            0.28 + idx * 0.022
          );
        });

        tl.to(
          '.ed-morph-shape',
          {
            scaleX: 1.48,
            scaleY: 0.42,
            opacity: 0,
            duration: 0.32,
            stagger: 0.022,
            force3D: true,
            ease: 'power3.inOut'
          },
          0.36
        );

        // 3. Letters inherit the exact stretched state & snap smoothly into normal proportions
        tl.to(
          '.ed-hero-char',
          {
            scaleX: 1,
            scaleY: 1,
            opacity: 1,
            duration: isMobile ? 0.58 : 0.72,
            stagger: isMobile ? 0.02 : 0.024,
            force3D: true,
            ease: 'expo.out',
            clearProps: 'transform,opacity'
          },
          0.44
        ).to(
          '.ed-hero-meta',
          {
            y: 0,
            opacity: 1,
            duration: 0.65,
            stagger: 0.07,
            ease: 'power3.out',
            clearProps: 'transform,opacity'
          },
          0.62
        );
      };

      if (window.__adhyBooted) {
        playEditorialReveal();
      } else {
        onBootReveal = playEditorialReveal;
        window.addEventListener('system-boot', onBootReveal, { once: true });
      }

      // Scroll-scrubbed kinetic horizontal split (desktop only for mobile 60fps)
      if (!isMobile && line1Ref.current && line2Ref.current) {
        gsap.to(line1Ref.current, {
          xPercent: -6,
          opacity: 0.45,
          ease: 'none',
          scrollTrigger: {
            trigger: heroRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.55
          }
        });

        gsap.to(line2Ref.current, {
          xPercent: 6,
          opacity: 0.45,
          ease: 'none',
          scrollTrigger: {
            trigger: heroRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.55
          }
        });
      }

      // Seamless infinite kinetic marquee with scroll-velocity boost
      if (marqueeRef.current) {
        const tween = gsap.to(marqueeRef.current, {
          xPercent: -50,
          repeat: -1,
          duration: 24,
          ease: 'none'
        });
        marqueeTweenRef.current = tween;

        ScrollTrigger.create({
          trigger: document.documentElement,
          start: 'top top',
          end: 'bottom bottom',
          onUpdate: (self) => {
            const boost = 1 + Math.min(3.5, Math.abs(self.getVelocity()) / 450);
            gsap.to(tween, { timeScale: boost, duration: 0.35, overwrite: true });
          }
        });
      }
    }, heroRef);

    return () => {
      if (onBootReveal) window.removeEventListener('system-boot', onBootReveal);
      ctx.revert();
    };
  }, []);

  const handleCharEnter = (e) => {
    const target = e.currentTarget;
    const lineEl = target.closest('.ed-hero-line-wrap');
    const chars = Array.from(lineEl?.querySelectorAll('.ed-hero-char') || []);
    const idx = chars.indexOf(target);

    chars.forEach((el, i) => {
      const dist = Math.abs(i - idx);
      if (dist === 0) {
        gsap.to(el, {
          y: -16,
          scale: 1.12,
          rotateZ: -4,
          duration: 0.28,
          ease: 'back.out(2.2)',
          overwrite: 'auto'
        });
      } else if (dist === 1) {
        gsap.to(el, {
          y: -8,
          scale: 1.04,
          rotateZ: i < idx ? -2 : 2,
          duration: 0.3,
          ease: 'power3.out',
          overwrite: 'auto'
        });
      } else if (dist === 2) {
        gsap.to(el, {
          y: -3,
          duration: 0.32,
          ease: 'power2.out',
          overwrite: 'auto'
        });
      }
    });
  };

  const handleCharLeave = (e) => {
    const lineEl = e.currentTarget.closest('.ed-hero-line-wrap');
    const chars = Array.from(lineEl?.querySelectorAll('.ed-hero-char') || []);
    gsap.to(chars, {
      y: 0,
      scale: 1,
      rotateZ: 0,
      duration: 0.6,
      ease: 'elastic.out(1, 0.42)',
      overwrite: 'auto'
    });
  };

  const renderEditorialWord = (word, accent = false, keyPrefix = 'w') =>
    word.split('').map((ch, idx) => {
      const shapeD = ARCHITECTURAL_SHAPES[idx % ARCHITECTURAL_SHAPES.length];
      const shapeColor = accent ? 'var(--beta-orange)' : 'var(--beta-text)';
      return (
        <span
          key={`${keyPrefix}-${idx}`}
          style={{
            position: 'relative',
            display: 'inline-block',
            verticalAlign: 'baseline'
          }}
        >
          {ch !== ' ' && (
            <svg
              className="ed-morph-shape"
              viewBox="0 0 100 100"
              aria-hidden="true"
              style={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                width: '0.68em',
                height: '0.68em',
                transform: 'translate(-50%, -50%)',
                pointerEvents: 'none',
                zIndex: 3
              }}
            >
              <path
                className="ed-morph-path"
                d={shapeD}
                fill="none"
                stroke={shapeColor}
                strokeWidth="5"
                strokeLinejoin="round"
              />
            </svg>
          )}
          <span
            className="ed-hero-char"
            onMouseEnter={handleCharEnter}
            onMouseLeave={handleCharLeave}
            style={{ display: 'inline-block', willChange: 'transform, opacity' }}
          >
            {ch === ' ' ? '\u00A0' : ch}
          </span>
        </span>
      );
    });

  return (
    <section
      id="hero"
      ref={heroRef}
      className="ed-hero-section"
      style={{
        paddingTop: 'clamp(92px, 11vw, 130px)',
        position: 'relative',
        zIndex: 2,
        overflowX: 'clip',
        overflowY: 'visible'
      }}
    >
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 0,
          pointerEvents: 'none',
          overflow: 'hidden'
        }}
      >
        <HoloMosaic
          color={isLightMode ? '#f5f3ec' : '#0b0c0b'}
          metalColor={isLightMode ? '#c93b00' : '#ff551a'}
          spectrum="warm"
          tileSize={1}
          gap={0.08}
          scatter={0.3}
          tilt={0.35}
          saturation={0.1}
          intensity={1.25}
          ripple={0.6}
          glitter={0.85}
          sheen={0.8}
          grain={0.08}
          speed={0.5}
          fade={0.35}
          opacity={isLightMode ? 0.2 : 0.26}
          lightMode={isLightMode}
          intro={true}
          mouseInteraction={true}
          flipOnClick={true}
          dpr={typeof window !== 'undefined' && window.innerWidth <= 768 ? 1 : 1.25}
        />
      </div>
      <div className="beta-container" style={{ position: 'relative', zIndex: 1 }}>
        <div className="ed-hero-stage">
          {/* Top Technical Annotation */}
          <div
            className="ed-hero-meta"
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '12px',
              borderBottom: '1px solid var(--beta-surface-border)',
              paddingBottom: '14px'
            }}
          >
            <span className="beta-mono-label" style={{ color: 'var(--beta-orange)' }}>
              {'00 // EDITORIAL PORTFOLIO — ADHY.TECH'}
            </span>
            <span className="beta-mono-dim">TRIVANDRUM, IN · B.TECH ECE 2024–2028</span>
          </div>

          {/* Strictly 2-Line Massive Heavy Bold Name with Masked Editorial Reveal */}
          <div className="ed-hero-name-wrap">
            <h1 className="beta-display-hero" aria-label={name}>
              <span
                ref={line1Ref}
                className="ed-hero-line-wrap"
                style={{
                  display: 'block',
                  whiteSpace: 'nowrap',
                  overflow: 'visible',
                  paddingBottom: '0.06em'
                }}
              >
                {renderEditorialWord(firstName, false, 'f')}
              </span>
              <span
                ref={line2Ref}
                className="beta-accent-word ed-hero-line-wrap"
                style={{
                  display: 'block',
                  whiteSpace: 'nowrap',
                  overflow: 'visible',
                  paddingBottom: '0.06em'
                }}
              >
                {renderEditorialWord(restName, true, 'r')}
              </span>
            </h1>
            <div
              ref={ruleRef}
              aria-hidden="true"
              style={{
                height: '1px',
                background: 'var(--beta-orange)',
                marginTop: 'clamp(10px, 1.8vw, 18px)',
                opacity: 0.65
              }}
            />
          </div>

          {/* Tiny Asymmetric Introduction & Editorial Links */}
          <div
            className="ed-hero-meta"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))',
              gap: 'clamp(20px, 4vw, 48px)',
              alignItems: 'end',
              paddingTop: '8px'
            }}
          >
            <div>
              <ScrambledText
                effect="scramble"
                radius={90}
                duration={1.0}
                speed={0.5}
                scrambleChars=".:"
                scrambleColor="var(--beta-orange)"
                clickBurst
                intro
                style={{
                  fontFamily: 'var(--font-accent)',
                  fontSize: '0.72rem',
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  color: 'var(--beta-text-muted)',
                  lineHeight: 1.7
                }}
              >
                {role}
              </ScrambledText>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <ScrambledText
                effect="scramble"
                radius={100}
                duration={1.2}
                speed={0.5}
                scrambleChars=".:"
                scrambleColor="var(--beta-orange)"
                clickBurst
                intro
                style={{
                  fontFamily: 'var(--font-body)',
                  fontSize: 'clamp(0.95rem, 1.15vw, 1.08rem)',
                  lineHeight: 1.6,
                  maxWidth: '460px',
                  color: 'var(--beta-text-dim)'
                }}
              >
                {bio}
              </ScrambledText>

              <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap', alignItems: 'center' }}>
                <button
                  type="button"
                  className="ed-magnetic-btn"
                  onClick={() => onOpenSection && onOpenSection('works')}
                  onMouseEnter={(e) => {
                    const icon = e.currentTarget.querySelector('svg');
                    if (icon) gsap.to(icon, { x: 4, y: 4, duration: 0.22, ease: 'power2.out' });
                  }}
                  onMouseLeave={(e) => {
                    const icon = e.currentTarget.querySelector('svg');
                    if (icon) gsap.to(icon, { x: 0, y: 0, duration: 0.3, ease: 'power3.out' });
                  }}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: '4px 0',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontFamily: 'var(--font-accent)',
                    fontSize: '0.76rem',
                    fontWeight: 700,
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                    color: 'var(--beta-orange)'
                  }}
                >
                  <span>Selected Works</span>
                  <FiArrowDownRight size={15} />
                </button>

                <button
                  type="button"
                  className="ed-magnetic-btn"
                  onClick={() => onOpenSection && onOpenSection('contact')}
                  onMouseEnter={(e) => {
                    const icon = e.currentTarget.querySelector('svg');
                    if (icon) gsap.to(icon, { x: 5, duration: 0.22, ease: 'power2.out' });
                  }}
                  onMouseLeave={(e) => {
                    const icon = e.currentTarget.querySelector('svg');
                    if (icon) gsap.to(icon, { x: 0, duration: 0.3, ease: 'power3.out' });
                  }}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: '4px 0',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontFamily: 'var(--font-accent)',
                    fontSize: '0.76rem',
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                    color: 'var(--beta-text)'
                  }}
                >
                  <span>Initiate Contact</span>
                  <FiArrowRight size={14} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Full-Width Kinetic Marquee Ticker (slows smoothly on hover) */}
      <div
        className="ed-marquee-wrap"
        aria-hidden="true"
        onMouseEnter={() => marqueeTweenRef.current && gsap.to(marqueeTweenRef.current, { timeScale: 0.18, duration: 0.4 })}
        onMouseLeave={() => marqueeTweenRef.current && gsap.to(marqueeTweenRef.current, { timeScale: 1, duration: 0.5 })}
      >
        <div className="ed-marquee-track" ref={marqueeRef}>
          {[...MARQUEE_TOKENS, ...MARQUEE_TOKENS].map((item, idx) => (
            <span key={idx} className="ed-marquee-item">
              {item}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
