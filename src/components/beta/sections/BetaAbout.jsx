import React, { useEffect, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { FiDownload, FiMapPin } from 'react-icons/fi';
import { BetaSectionHeading } from '../ui/BetaSectionHeading';
import ScrambledText from '../ui/ScrambledText';
import { useSanityQuery } from '../../../hooks/useSanityQuery';
import { useSiteMode } from '../../../contexts/SiteModeContext';
import { urlFor } from '../../../sanity';
import betaHeroCutout from '../../../assets/beta-hero-cutout.png';

gsap.registerPlugin(ScrollTrigger);

const DEFAULT_STATS = [
  { value: '300+', label: 'Members Led (ISTE)' },
  { value: '4+', label: 'Projects Built' },
  { value: '20+', label: 'Designs Done · More on the way' },
  { value: '10+', label: 'Tech Stacks' }
];

export function BetaAbout({ embedded = false }) {
  const { data: aboutData } = useSanityQuery('*[_type == "about"][0]');
  const { lang, t } = useSiteMode();
  const statsRef = useRef(null);
  const cutoutWrapRef = useRef(null);
  const cutoutImgRef = useRef(null);

  const bioParagraphs =
    lang === 'en' && aboutData?.bioParagraphs?.length
      ? aboutData.bioParagraphs
      : [t('about.bio1'), t('about.bio2'), t('about.bio3')];

  const stats = (aboutData?.stats || DEFAULT_STATS).map((s, idx) => {
    const isMembersStat = idx === 0 && (/300/.test(String(s.value)) || /years?\s*(of\s*)?learning/i.test(String(s.label || '')));
    const resolvedLabel = isMembersStat ? 'Members Led (ISTE)' : s.label;
    return {
      ...s,
      label: lang === 'en' ? resolvedLabel : t(`about.stat${idx}`, resolvedLabel)
    };
  });

  useEffect(() => {
    if (!statsRef.current) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      const nodes = statsRef.current.querySelectorAll('.beta-about-stat-val');
      nodes.forEach((node) => {
        const raw = node.dataset.value || '';
        const match = raw.match(/^(\d+)(.*)$/);
        if (!match) return;
        const target = parseInt(match[1], 10);
        const suffix = match[2] || '';
        const counter = { val: 0 };
        gsap.to(counter, {
          val: target,
          duration: 1.05,
          snap: { val: 1 },
          ease: 'power3.out',
          onUpdate: () => {
            node.textContent = `${Math.round(counter.val)}${suffix}`;
          }
        });
      });
    }, statsRef);

    return () => ctx.revert();
  }, [stats.length]);

  useLayoutEffect(() => {
    if (!cutoutWrapRef.current || !cutoutImgRef.current) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const wrap = cutoutWrapRef.current;
    const img = cutoutImgRef.current;
    const isMobile = typeof window !== 'undefined' && window.innerWidth <= 768;

    const ctx = gsap.context(() => {
      // 1. Guaranteed sharp-focus reveal once in viewport (transform-only on mobile)
      gsap.fromTo(
        wrap,
        { clipPath: 'inset(100% 0% 0% 0%)' },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: isMobile ? 0.75 : 1.05,
          ease: 'power4.out',
          clearProps: 'clipPath',
          scrollTrigger: {
            trigger: wrap,
            start: 'top 88%',
            once: true
          }
        }
      );

      gsap.fromTo(
        img,
        isMobile ? { scale: 1.08, opacity: 0 } : { scale: 1.14, filter: 'blur(16px) brightness(0.75)' },
        {
          scale: 1,
          opacity: 1,
          filter: 'none',
          duration: isMobile ? 0.75 : 1.05,
          force3D: true,
          ease: 'power4.out',
          clearProps: 'filter,transform,opacity',
          scrollTrigger: {
            trigger: wrap,
            start: 'top 88%',
            once: true
          }
        }
      );

      // 2. Pure-transform scrubbed 3D parallax float (desktop only)
      if (!isMobile) {
        gsap.fromTo(
          img,
          { yPercent: 4, rotateY: -4, z: -24 },
          {
            yPercent: -4,
            rotateY: 4,
            z: 12,
            force3D: true,
            ease: 'none',
            scrollTrigger: {
              trigger: wrap,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.6
            }
          }
        );
      }

      // 3. Staggered editorial bio paragraph reveal
      gsap.fromTo(
        '.ed-about-para',
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.75,
          stagger: 0.1,
          force3D: true,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: wrap,
            start: 'top 85%',
            once: true
          }
        }
      );
      // 4. Stat cards 3D elastic pop-in
      if (statsRef.current) {
        gsap.fromTo(
          statsRef.current.children,
          { y: 36, scale: 0.88, rotateZ: -2, opacity: 0 },
          {
            y: 0,
            scale: 1,
            rotateZ: 0,
            opacity: 1,
            duration: 0.75,
            stagger: 0.08,
            ease: 'back.out(1.6)',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: statsRef.current,
              start: 'top 88%',
              once: true
            }
          }
        );
      }
    }, cutoutWrapRef);

    // 5. 3D Studio Mouse-Tilt on the cutout frame
    const rxTo = gsap.quickTo(img, 'rotateX', { duration: 0.5, ease: 'power2.out' });
    const ryTo = gsap.quickTo(img, 'rotateY', { duration: 0.5, ease: 'power2.out' });

    const onMove = (e) => {
      const r = wrap.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      ryTo(x * 12);
      rxTo(-y * 9);
      wrap.style.background = `radial-gradient(circle at ${(x + 0.5) * 100}% ${(y + 0.5) * 100}%, rgba(255, 85, 26, 0.28) 0%, rgba(255, 85, 26, 0.05) 45%, transparent 72%)`;
    };
    const onLeave = () => {
      rxTo(0);
      ryTo(0);
    };

    wrap.addEventListener('mousemove', onMove);
    wrap.addEventListener('mouseleave', onLeave);
    ScrollTrigger.refresh();

    return () => {
      ctx.revert();
      wrap.removeEventListener('mousemove', onMove);
      wrap.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  const location =
    lang === 'en'
      ? aboutData?.location || t('about.location', 'Kerala, India · Open to Remote & Relocation')
      : t('about.location', 'Kerala, India · Open to Remote & Relocation');

  const profileImage = aboutData?.profileImage ? urlFor(aboutData.profileImage).url() : betaHeroCutout;
  const resumeHref = aboutData?.resumeUrl || '/resume.pdf';

  const body = (
    <div className="beta-split-asymmetric">
          {/* Left: BG-less Cutout Portrait with Scroll Reveal */}
          <div>
            <div
              ref={cutoutWrapRef}
              style={{
                position: 'relative',
                marginBottom: '20px',
                padding: '16px 12px 0',
                background:
                  'radial-gradient(circle at 50% 48%, rgba(255, 85, 26, 0.22) 0%, rgba(255, 85, 26, 0.04) 48%, transparent 72%)',
                borderBottom: '1px solid var(--beta-surface-border)',
                overflow: 'hidden'
              }}
            >
              <img
                ref={cutoutImgRef}
                src={profileImage}
                alt="Adhithya Mohan"
                loading="lazy"
                onLoad={() => ScrollTrigger.refresh()}
                style={{
                  width: '100%',
                  maxHeight: '560px',
                  objectFit: 'contain',
                  objectPosition: 'bottom center',
                  display: 'block',
                  transformPerspective: 900,
                  filter: 'drop-shadow(0 28px 44px rgba(0, 0, 0, 0.55))',
                  willChange: 'transform, filter'
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  bottom: '12px',
                  left: '12px',
                  fontFamily: 'var(--font-accent)',
                  fontSize: '0.66rem',
                  letterSpacing: '0.12em',
                  color: 'var(--beta-text-muted)'
                }}
              >
                {'FIG. 01 // ADHITHYA MOHAN'}
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontFamily: 'var(--font-accent)',
                fontSize: '0.74rem',
                color: 'var(--beta-neon)',
                marginBottom: '16px'
              }}
            >
              <FiMapPin size={14} />
              <span>{location}</span>
            </div>

            <a
              href={resumeHref}
              target="_blank"
              rel="noopener noreferrer"
              className="beta-btn beta-btn--primary"
              style={{ width: '100%' }}
            >
              <FiDownload size={14} />
              <span>{t('about.cta', 'Download Resume')}</span>
            </a>
          </div>

          {/* Right: 3 Editorial Bio Paragraphs & Stats Grid */}
          <div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', marginBottom: '32px' }}>
              {bioParagraphs.map((para, i) => (
                <ScrambledText
                  key={i}
                  className="ed-about-para"
                  effect="scramble"
                  radius={100}
                  duration={1.2}
                  speed={0.5}
                  scrambleChars=".:"
                  scrambleColor="var(--beta-orange)"
                  clickBurst
                  intro
                  style={{
                    fontSize: i === 0 ? 'clamp(1.08rem, 1.5vw, 1.28rem)' : '0.98rem',
                    color: i === 0 ? 'var(--beta-text)' : 'var(--beta-text-dim)',
                    lineHeight: 1.75
                  }}
                >
                  {para}
                </ScrambledText>
              ))}
            </div>

            <div
              ref={statsRef}
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: '16px',
                borderTop: '1px solid var(--beta-surface-border)',
                paddingTop: '24px'
              }}
            >
              {stats.map((stat, idx) => (
                <div
                  key={idx}
                  onMouseEnter={(e) => {
                    gsap.to(e.currentTarget, { y: -6, scale: 1.03, borderColor: 'var(--beta-orange)', duration: 0.28, ease: 'power3.out', overwrite: 'auto' });
                    const val = e.currentTarget.querySelector('.beta-about-stat-val');
                    if (val) gsap.to(val, { scale: 1.08, x: 4, duration: 0.25, ease: 'back.out(2)', overwrite: 'auto' });
                  }}
                  onMouseLeave={(e) => {
                    gsap.to(e.currentTarget, { y: 0, scale: 1, borderColor: 'var(--beta-surface-border)', duration: 0.45, ease: 'elastic.out(1, 0.5)', overwrite: 'auto' });
                    const val = e.currentTarget.querySelector('.beta-about-stat-val');
                    if (val) gsap.to(val, { scale: 1, x: 0, duration: 0.4, ease: 'elastic.out(1, 0.5)', overwrite: 'auto' });
                  }}
                  style={{
                    background: 'var(--beta-surface-card)',
                    border: '1px solid var(--beta-surface-border)',
                    padding: '20px',
                    borderRadius: '14px',
                    cursor: 'default'
                  }}
                >
                  <div
                    className="beta-about-stat-val"
                    data-value={stat.value}
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: '2rem',
                      fontWeight: 700,
                      color: idx === 0 ? 'var(--beta-orange)' : 'var(--beta-text)',
                      lineHeight: 1
                    }}
                  >
                    {stat.value}
                  </div>
                  <div
                    style={{
                      fontFamily: 'var(--font-accent)',
                      fontSize: '0.72rem',
                      color: 'var(--beta-text-muted)',
                      marginTop: '8px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.06em'
                    }}
                  >
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
  );

  if (embedded) return body;

  return (
    <section id="about" className="beta-section" style={{ background: 'var(--beta-surface)' }}>
      <div className="beta-container">
        <BetaSectionHeading
          index="01"
          topic="WHO I AM"
          rule={`${aboutData?.experienceYears || '2+'} YEARS BUILDING`}
          titleWhite="About"
          titleOrange="Me."
          subtitle="Engineer, Media Secretary, Co-Founder, and Visual Storyteller."
        />
        {body}
      </div>
    </section>
  );
}
