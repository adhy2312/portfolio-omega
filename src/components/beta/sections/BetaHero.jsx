import React, { useLayoutEffect, useRef } from 'react';
import { FiArrowDownRight, FiArrowRight } from 'react-icons/fi';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useSanityQuery } from '../../../hooks/useSanityQuery';
import { useSiteMode } from '../../../contexts/SiteModeContext';

gsap.registerPlugin(ScrollTrigger);

const MARQUEE_TOKENS = [
  'B.TECH ECE @ MBCET',
  'MEDIA SECRETARY @ SENATE',
  'CO-FOUNDER @ FINANCE CLUB',
  'LEAD PHOTOGRAPHER @ FRAMES',
  'FULL-STACK & EMBEDDED AI',
  'TRIVANDRUM, IN'
];

// Smooth 4-segment cubic Bezier shapes (all normalized with identical C-command structure for silky GSAP morphing)
const ELEGANT_SHAPES = [
  // Smooth Circle
  'M50,8 C73,8 92,27 92,50 C92,73 73,92 50,92 C27,92 8,73 8,50 C8,27 27,8 50,8 Z',
  // Sleek 4-Point Astroid Star (curved inward)
  'M50,6 C54,36 64,46 94,50 C64,54 54,64 50,94 C46,64 36,54 6,50 C36,46 46,36 50,6 Z',
  // Organic 4-Petal Rosette
  'M50,18 C68,4 96,32 82,50 C96,68 68,96 50,82 C32,96 4,68 18,50 C4,32 32,4 50,18 Z',
  // Curved Squircle / Pill
  'M50,10 C84,10 90,16 90,50 C90,84 84,90 50,90 C16,90 10,84 10,50 C10,16 16,10 50,10 Z',
  // Orbital Leaf / Marquise
  'M50,6 C78,24 84,38 92,50 C84,62 78,76 50,94 C22,76 16,62 8,50 C16,38 22,24 50,6 Z'
];

// Target expanded sleek ring (identical 4-segment cubic Bezier structure)
const TARGET_BEZIER_RING =
  'M50,4 C75,4 96,25 96,50 C96,75 75,96 50,96 C25,96 4,75 4,50 C4,25 25,4 50,4 Z';

// Curated high-fashion multicolor palette
const SHAPE_PALETTE = [
  '#FF551A', // Electric Orange
  '#F4F2EB', // Editorial Ivory
  '#38BDF8', // Sky Cyan
  '#C4FF00', // Acid Lime
  '#FB7185', // Coral Rose
  '#FACC15', // Warm Gold
  '#A78BFA'  // Soft Violet
];

export function BetaHero({ onOpenSection }) {
  const { data: heroData } = useSanityQuery('*[_type == "hero"][0]');
  const { t } = useSiteMode();

  const heroRef = useRef(null);
  const line1Ref = useRef(null);
  const line2Ref = useRef(null);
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
    let onBootMorph;

    const ctx = gsap.context(() => {
      // Initial state: letters hidden, dual-layer Bezier shapes ready
      gsap.set('.ed-hero-char', {
        scaleX: 0.35,
        scaleY: 1.5,
        opacity: 0,
        transformOrigin: 'center center'
      });
      gsap.set('.ed-morph-shape', {
        scale: 0,
        y: (i) => (i % 2 === 0 ? -24 : 24),
        rotation: (i) => (i % 2 === 0 ? -90 : 90),
        opacity: 0,
        transformOrigin: 'center center'
      });
      gsap.set('.ed-morph-orbit', {
        scale: 0.4,
        rotation: (i) => (i % 2 === 0 ? 120 : -120),
        opacity: 0,
        transformOrigin: 'center center'
      });
      gsap.set('.ed-morph-path', {
        strokeDasharray: 320,
        strokeDashoffset: 320
      });
      gsap.set('.ed-hero-meta', { y: 20, opacity: 0 });

      const playShapeMorph = () => {
        const tl = gsap.timeline({ delay: 0.08 });

        // Phase 1: Dual-layer Bezier shapes glide in & draw their strokes
        tl.to('.ed-morph-shape', {
          scale: 1,
          y: 0,
          rotation: 0,
          opacity: 1,
          duration: 0.55,
          stagger: { each: 0.036, from: 'center' },
          force3D: true,
          ease: 'back.out(1.7)'
        })
          .to(
            '.ed-morph-orbit',
            {
              scale: 1.15,
              rotation: 0,
              opacity: 0.75,
              duration: 0.65,
              stagger: { each: 0.036, from: 'center' },
              force3D: true,
              ease: 'power3.out'
            },
            0.04
          )
          .to(
            '.ed-morph-path',
            {
              strokeDashoffset: 0,
              duration: 0.52,
              stagger: { each: 0.03, from: 'center' },
              ease: 'power2.out'
            },
            0.05
          );

        // Phase 2: Smooth cubic Bezier morph into sleek expanded rings + counter-rotation
        const shapePaths = gsap.utils.toArray('.ed-morph-path');
        shapePaths.forEach((pathEl, idx) => {
          tl.to(
            pathEl,
            {
              attr: { d: TARGET_BEZIER_RING, 'stroke-width': 1.2 },
              duration: 0.48,
              ease: 'power3.inOut'
            },
            0.46 + idx * 0.028
          );
        });

        tl.to(
          '.ed-morph-orbit',
          {
            scale: 1.75,
            rotation: (i) => (i % 2 === 0 ? -90 : 90),
            opacity: 0,
            duration: 0.45,
            stagger: { each: 0.028, from: 'start' },
            force3D: true,
            ease: 'power2.in'
          },
          0.62
        ).to(
          '.ed-morph-shape',
          {
            scale: 1.5,
            opacity: 0,
            duration: 0.38,
            stagger: { each: 0.028, from: 'start' },
            force3D: true,
            ease: 'power2.in'
          },
          0.68
        );

        // Phase 3: Letters emerge seamlessly from the morphed shapes
        tl.to(
          '.ed-hero-char',
          {
            scaleX: 1,
            scaleY: 1,
            opacity: 1,
            duration: 0.85,
            stagger: { each: 0.035, from: 'start' },
            force3D: true,
            ease: 'elastic.out(1, 0.58)',
            clearProps: 'transform,opacity'
          },
          0.74
        );

        tl.to(
          '.ed-hero-meta',
          {
            y: 0,
            opacity: 1,
            duration: 0.75,
            stagger: 0.08,
            ease: 'power3.out',
            clearProps: 'transform,opacity'
          },
          0.95
        );
      };

      if (window.__adhyBooted) {
        playShapeMorph();
      } else {
        onBootMorph = playShapeMorph;
        window.addEventListener('system-boot', onBootMorph, { once: true });
      }

      // Scroll-scrubbed kinetic 3D split (desktop only for mobile 60fps)
      if (!isMobile && line1Ref.current && line2Ref.current) {
        gsap.to(line1Ref.current, {
          xPercent: -8,
          rotateX: 12,
          letterSpacing: '0.02em',
          filter: 'blur(4px)',
          opacity: 0.4,
          ease: 'none',
          scrollTrigger: {
            trigger: heroRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.55
          }
        });

        gsap.to(line2Ref.current, {
          xPercent: 8,
          rotateX: -12,
          letterSpacing: '0.02em',
          filter: 'blur(4px)',
          opacity: 0.4,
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
          duration: 22,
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
      if (onBootMorph) window.removeEventListener('system-boot', onBootMorph);
      ctx.revert();
    };
  }, []);

  const handleCharEnter = (e) => {
    const target = e.currentTarget;
    const slots = Array.from(target.closest('.ed-hero-line-wrap')?.querySelectorAll('.ed-hero-char') || []);
    const idx = slots.indexOf(target);

    slots.forEach((el, i) => {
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
    const slots = Array.from(e.currentTarget.closest('.ed-hero-line-wrap')?.querySelectorAll('.ed-hero-char') || []);
    gsap.to(slots, {
      y: 0,
      scale: 1,
      rotateZ: 0,
      duration: 0.6,
      ease: 'elastic.out(1, 0.42)',
      overwrite: 'auto'
    });
  };

  const renderMorphWord = (word, accent = false, keyPrefix = 'w') =>
    word.split('').map((ch, idx) => {
      const shapeD = ELEGANT_SHAPES[idx % ELEGANT_SHAPES.length];
      const paletteOffset = accent ? 3 : 0;
      const shapeColor = SHAPE_PALETTE[(idx + paletteOffset) % SHAPE_PALETTE.length];
      const orbitColor = SHAPE_PALETTE[(idx + paletteOffset + 2) % SHAPE_PALETTE.length];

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
                width: '0.86em',
                height: '0.86em',
                transform: 'translate(-50%, -50%)',
                pointerEvents: 'none',
                zIndex: 3,
                overflow: 'visible'
              }}
            >
              <circle
                className="ed-morph-orbit"
                cx="50"
                cy="50"
                r="46"
                fill="none"
                stroke={orbitColor}
                strokeWidth="1.6"
                strokeDasharray="16 12"
                strokeLinecap="round"
              />
              <path
                className="ed-morph-path"
                d={shapeD}
                fill="none"
                stroke={shapeColor}
                strokeWidth="3.2"
                strokeLinecap="round"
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
      <div className="beta-container">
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

          {/* Strictly 2-Line Massive Heavy Bold Name with GSAP Geometric Shape-to-Text Morph */}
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
                {renderMorphWord(firstName, false, 'f')}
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
                {renderMorphWord(restName, true, 'r')}
              </span>
            </h1>
          </div>

          {/* Tiny Asymmetric Introduction & Editorial Links */}
          <div
            className="ed-hero-meta"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))',
              gap: 'clamp(20px, 4vw, 48px)',
              alignItems: 'end',
              borderTop: '1px solid var(--beta-surface-border)',
              paddingTop: '22px'
            }}
          >
            <div>
              <p
                style={{
                  fontFamily: 'var(--font-accent)',
                  fontSize: '0.72rem',
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  color: 'var(--beta-text-muted)',
                  margin: 0,
                  lineHeight: 1.7
                }}
              >
                {role}
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <p
                style={{
                  fontFamily: 'var(--font-body)',
                  fontSize: 'clamp(0.95rem, 1.15vw, 1.08rem)',
                  lineHeight: 1.6,
                  margin: 0,
                  maxWidth: '460px',
                  color: 'var(--beta-text-dim)'
                }}
              >
                {bio}
              </p>

              <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap', alignItems: 'center' }}>
                <button
                  type="button"
                  className="ed-magnetic-btn"
                  onClick={() => onOpenSection && onOpenSection('works')}
                  onMouseEnter={(e) => {
                    const icon = e.currentTarget.querySelector('svg');
                    if (icon) gsap.to(icon, { x: 4, y: 4, duration: 0.25, ease: 'back.out(2)' });
                  }}
                  onMouseLeave={(e) => {
                    const icon = e.currentTarget.querySelector('svg');
                    if (icon) gsap.to(icon, { x: 0, y: 0, duration: 0.4, ease: 'elastic.out(1, 0.5)' });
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
                    if (icon) gsap.to(icon, { x: 6, duration: 0.25, ease: 'back.out(2)' });
                  }}
                  onMouseLeave={(e) => {
                    const icon = e.currentTarget.querySelector('svg');
                    if (icon) gsap.to(icon, { x: 0, duration: 0.4, ease: 'elastic.out(1, 0.5)' });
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
