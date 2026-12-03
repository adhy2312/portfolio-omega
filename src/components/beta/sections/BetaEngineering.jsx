import React, { useState, useMemo, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { FiArrowUpRight, FiExternalLink, FiGithub } from 'react-icons/fi';
import { BetaSectionHeading } from '../ui/BetaSectionHeading';
import { ProjectModal } from '../ui/ProjectModal';
import ScrambledText from '../ui/ScrambledText';
import { useSanityQuery } from '../../../hooks/useSanityQuery';

const DEFAULT_PROJECTS = [
  {
    id: 'iste-mbcet-portal',
    number: '01',
    status: 'PRODUCTION DEPLOYED',
    category: 'fullstack',
    title: 'ISTE MBCET Portal',
    tagline: 'Organizational Portal, Membership Engine & Event Hub',
    overview:
      'A full-featured organizational portal for ISTE MBCET — built with Next.js and Sanity CMS. Features membership management, event listings, internship launchpad, and a premium UI.',
    problem:
      'Disjointed manual forms and fragmented spreadsheets caused dropped registrations during high-volume technical events.',
    approach:
      'Architected a Next.js + Sanity CMS + Supabase portal with atomic role-based access and GSAP micro-interactions.',
    technologies: ['Next.js', 'Sanity CMS', 'Supabase', 'GSAP'],
    liveUrl: 'https://istembcet-web.vercel.app/',
    githubUrl: 'https://github.com/adhy2312/ISTE-WEBSITE'
  },
  {
    id: 'automated-cert-gen',
    number: '02',
    status: 'FULL-STACK AUTOMATION',
    category: 'fullstack',
    title: 'Automated Certificate Gen',
    tagline: 'Bulk Template Rendering & Automated Email Delivery',
    overview:
      'A full-stack application designed to automate the generation and distribution of certificates. Features an intuitive dashboard to manage templates, user records, and bulk email delivery.',
    problem:
      'Manually generating and emailing hundreds of event certificates takes days and introduces naming typos.',
    approach:
      'Built a React + Node.js + Express pipeline with dynamic template rendering and automated SMTP dispatch.',
    technologies: ['React', 'Node.js', 'Express', 'Automation'],
    liveUrl: null,
    githubUrl: 'https://github.com/adhy2312/certificate-generator-app'
  },
  {
    id: 'odoo-kicad-sync',
    number: '03',
    status: 'HARDWARE ERP PIPELINE',
    category: 'electronics',
    title: 'Odoo - KiCad BOM Sync',
    tagline: 'Automated Electronics Manufacturing & ERP Bridge',
    overview:
      'A specialized Python cron job that automatically synchronizes KiCad Bill of Materials (BOM) directly into Odoo. Automates sales order generation and manages inventory components seamlessly.',
    problem:
      'Manual entry of electronic components from CAD tools into enterprise ERP inventory is error-prone and delays procurement.',
    approach:
      'Developed an automated Python XML-RPC parser validating KiCad footprints and syncing directly to Odoo inventory.',
    technologies: ['Python', 'Odoo ERP', 'KiCad', 'Cron Job'],
    liveUrl: null,
    githubUrl: 'https://github.com/adhy2312/Odoo-KiCad-Sync'
  },
  {
    id: 'smart-lighting-esp32',
    number: '04',
    status: 'EMBEDDED HARDWARE',
    category: 'electronics',
    title: 'Smart Lighting System (IoT)',
    tagline: 'Closed-Loop ESP32 Ambient & Motion Controller',
    overview:
      'An ESP32-based intelligent lighting controller that reacts to ambient light and motion. Features Bluetooth configuration, LDR sensor integration, and real-time PWM dimming.',
    problem:
      'Variable ambient light alters inspection visibility and wastes power across workbenches.',
    approach:
      'Programmed Embedded C closed-loop PWM dimming on ESP32 with BLE parameters and calibrated LDR sensing.',
    technologies: ['ESP32', 'Arduino', 'Embedded C', 'IoT'],
    liveUrl: null,
    githubUrl: 'https://github.com/adhy2312/lumina-studio'
  },
  {
    id: 'portfolio-website',
    number: '05',
    status: 'LIVE PLATFORM',
    category: 'fullstack',
    title: 'Portfolio Website & Mini-Adhy',
    tagline: 'Interactive Full-Stack Portfolio & 10-Agent AI Monolith',
    overview:
      'This very portfolio — a full-stack React app featuring the Mini-Adhy AI companion powered by Gemini/Groq/Fastify, real-time Spotify Now Playing integration, and dynamic content managed via Sanity CMS.',
    problem:
      'Standard static portfolios lack real-time observability, multi-provider AI resilience, and interactive architectural depth.',
    approach:
      'Built a React 19 frontend with Sanity CMS, W3C OpenTelemetry tracing, and an isolated Swiss Beta design channel.',
    technologies: ['React 19', 'Sanity CMS', 'Gemini API', 'Spotify API', 'GSAP'],
    liveUrl: 'https://adhy.tech/',
    githubUrl: 'https://github.com/adhy2312/portfolio'
  },
  {
    id: 'figma-design-system',
    number: '06',
    status: 'UI/UX ARCHITECTURE',
    category: 'design',
    title: 'Figma Design System',
    tagline: 'Modular Component Library & Typography Scale',
    overview:
      'A comprehensive UI kit and design system built in Figma — includes component library, color palette, typography scale, spacing grid, and interactive prototypes.',
    problem:
      'Inconsistent spacing, ad-hoc colors, and unstandardized components slow down multi-team product delivery.',
    approach:
      'Established atomic design tokens, responsive grids, and interactive component variants in Figma.',
    technologies: ['Figma', 'UI/UX', 'Prototyping', 'Design System'],
    liveUrl: null,
    githubUrl: null
  },
  {
    id: 'photo-story-series',
    number: '07',
    status: 'VISUAL DIRECTION',
    category: 'photography',
    title: 'Photo Story Series',
    tagline: 'Street, Portrait & Golden-Hour Documentary',
    overview:
      'A curated visual storytelling project capturing human emotion, urban textures, and golden-hour landscapes. Shot and graded in Adobe Lightroom.',
    problem:
      'Institutional and street photography often lacks cohesive tonal grading and narrative sequencing.',
    approach:
      'Directed intentional compositions with fast prime lenses and consistent Lightroom color science.',
    technologies: ['Photography', 'Lightroom', 'Street', 'Documentary'],
    liveUrl: 'https://www.instagram.com/zoomout_frames',
    githubUrl: null
  }
];

const FILTERS = [
  { key: 'all', label: 'ALL' },
  { key: 'fullstack', label: 'FULL-STACK' },
  { key: 'electronics', label: 'ELECTRONICS' },
  { key: 'design', label: 'DESIGN' },
  { key: 'photography', label: 'PHOTOGRAPHY' }
];

export function BetaEngineering({ embedded = false }) {
  const { data: sanityProjects } = useSanityQuery('*[_type == "project"] | order(order asc)');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedProject, setSelectedProject] = useState(null);
  const [hoveredProject, setHoveredProject] = useState(null);
  const floatCardRef = useRef(null);
  const floatPosRef = useRef({ x: null, y: null, lastX: 0 });

  const projects = useMemo(() => {
    if (Array.isArray(sanityProjects) && sanityProjects.length > 0) {
      return sanityProjects.map((p, idx) => ({
        id: p._id || `proj-${idx}`,
        number: String(idx + 1).padStart(2, '0'),
        status: (p.category || 'FEATURED').toUpperCase(),
        category: (p.category || 'fullstack').toLowerCase(),
        title: p.title,
        tagline: (p.tags || []).slice(0, 3).join(' · ') || 'Engineered System',
        overview: p.description || '',
        problem: p.problem || 'Built to solve a real-world engineering or creative workflow bottleneck.',
        approach: p.approach || `Implemented using ${(p.tags || ['modern engineering tools']).join(', ')}.`,
        technologies: p.tags || [],
        liveUrl: p.liveLink || null,
        githubUrl: p.githubLink || null
      }));
    }
    return DEFAULT_PROJECTS;
  }, [sanityProjects]);

  const filtered = useMemo(() => {
    if (selectedCategory === 'all') return projects;
    return projects.filter((p) => p.category === selectedCategory);
  }, [projects, selectedCategory]);

  const listRef = useRef(null);

  const handleListMouseMove = (e) => {
    if (!floatCardRef.current || !window.matchMedia('(pointer: fine)').matches) return;
    if (!floatPosRef.current.x) {
      floatPosRef.current.x = gsap.quickTo(floatCardRef.current, 'left', { duration: 0.28, ease: 'power3.out' });
      floatPosRef.current.y = gsap.quickTo(floatCardRef.current, 'top', { duration: 0.28, ease: 'power3.out' });
    }
    const dx = Math.max(-12, Math.min(12, e.clientX - floatPosRef.current.lastX));
    floatPosRef.current.lastX = e.clientX;
    floatPosRef.current.x(e.clientX);
    floatPosRef.current.y(e.clientY);
    gsap.to(floatCardRef.current, { rotation: dx * 0.35, duration: 0.25, ease: 'power2.out', overwrite: 'auto' });
  };

  const showFloatPreview = (project) => {
    if (!window.matchMedia('(pointer: fine)').matches) return;
    setHoveredProject(project);
    if (floatCardRef.current) {
      gsap.to(floatCardRef.current, { opacity: 1, scale: 1, duration: 0.22, ease: 'power3.out', overwrite: 'auto' });
    }
  };

  const hideFloatPreview = () => {
    if (floatCardRef.current) {
      gsap.to(floatCardRef.current, { opacity: 0, scale: 0.9, duration: 0.18, ease: 'power2.in', overwrite: 'auto' });
    }
  };

  useLayoutEffect(() => {
    if (!listRef.current) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.ed-work-row',
        { y: 36, rotateX: -8, filter: 'blur(8px)', opacity: 0, transformPerspective: 900 },
        {
          y: 0,
          rotateX: 0,
          filter: 'blur(0px)',
          opacity: 1,
          duration: 0.65,
          stagger: 0.07,
          ease: 'power3.out',
          clearProps: 'transform,opacity,filter'
        }
      );
    }, listRef);

    return () => ctx.revert();
  }, [selectedCategory]);

  const body = (
    <>
        {/* Rounded Pill Filter Tabs */}
        <div
          style={{
            display: 'flex',
            gap: '8px',
            flexWrap: 'wrap',
            marginBottom: '28px',
            borderBottom: '1px solid var(--beta-surface-border)',
            paddingBottom: '16px'
          }}
        >
          {FILTERS.map((f) => {
            const active = selectedCategory === f.key;
            return (
              <button
                key={f.key}
                type="button"
                className="ed-magnetic-btn"
                onClick={(e) => {
                  setSelectedCategory(f.key);
                  gsap.fromTo(e.currentTarget, { scale: 0.9 }, { scale: 1, duration: 0.4, ease: 'back.out(2.2)' });
                }}
                style={{
                  fontFamily: 'var(--font-accent)',
                  fontSize: '0.7rem',
                  letterSpacing: '0.1em',
                  padding: '8px 18px',
                  borderRadius: '9999px',
                  cursor: 'pointer',
                  border: active ? '1px solid var(--beta-orange)' : '1px solid var(--beta-surface-border)',
                  background: active ? 'var(--beta-orange)' : 'transparent',
                  color: active ? '#ffffff' : 'var(--beta-text-dim)',
                  transition: 'all var(--beta-duration-fast) var(--beta-ease-out)'
                }}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        {/* Brutalist Editorial Index Rows */}
        <div
          ref={listRef}
          onMouseMove={handleListMouseMove}
          onMouseLeave={hideFloatPreview}
          style={{ borderTop: '1px solid var(--beta-surface-border)' }}
        >
          {filtered.map((project) => (
            <article
              key={project.id}
              className="ed-work-row"
              onClick={() => setSelectedProject(project)}
              onMouseEnter={(e) => {
                showFloatPreview(project);
                const arrowBtn = e.currentTarget.querySelector('.ed-work-arrow');
                if (arrowBtn) gsap.to(arrowBtn, { rotate: 45, scale: 1.12, borderColor: 'var(--beta-orange)', color: 'var(--beta-orange)', duration: 0.3, ease: 'back.out(2)', overwrite: 'auto' });
              }}
              onMouseLeave={(e) => {
                const arrowBtn = e.currentTarget.querySelector('.ed-work-arrow');
                if (arrowBtn) gsap.to(arrowBtn, { rotate: 0, scale: 1, borderColor: 'var(--beta-surface-border-strong)', color: 'var(--beta-text)', duration: 0.45, ease: 'elastic.out(1, 0.5)', overwrite: 'auto' });
              }}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setSelectedProject(project);
                }
              }}
            >
              <span className="beta-mono-label" style={{ color: 'var(--beta-orange)' }}>
                {project.number} / {project.status}
              </span>

              <h3 className="ed-work-title" style={{ margin: 0, color: 'var(--beta-text)' }}>
                {project.title}
              </h3>

              <div>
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
                    fontSize: '0.96rem',
                    lineHeight: 1.6,
                    color: 'var(--beta-text-dim)',
                    margin: '0 0 12px 0'
                  }}
                >
                  {project.overview}
                </ScrambledText>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {(project.technologies || []).slice(0, 4).map((tech) => (
                    <span
                      key={tech}
                      className="beta-mono-dim"
                      style={{
                        fontSize: '0.68rem',
                        border: '1px solid var(--beta-surface-border)',
                        padding: '3px 9px',
                        borderRadius: '4px'
                      }}
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div
                style={{ display: 'flex', alignItems: 'center', gap: '10px', justifySelf: 'end' }}
                onClick={(e) => e.stopPropagation()}
              >
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${project.title} Live Demo`}
                    style={{ color: 'var(--beta-text-muted)', display: 'inline-flex', padding: '6px' }}
                  >
                    <FiExternalLink size={16} />
                  </a>
                )}
                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${project.title} GitHub`}
                    style={{ color: 'var(--beta-text-muted)', display: 'inline-flex', padding: '6px' }}
                  >
                    <FiGithub size={16} />
                  </a>
                )}
                <button
                  type="button"
                  className="ed-work-arrow ed-magnetic-btn"
                  onClick={() => setSelectedProject(project)}
                  aria-label={`Inspect ${project.title}`}
                  style={{
                    background: 'none',
                    border: '1px solid var(--beta-surface-border-strong)',
                    color: 'var(--beta-text)',
                    width: '40px',
                    height: '40px',
                    borderRadius: '50%',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer'
                  }}
                >
                  <FiArrowUpRight size={16} />
                </button>
              </div>
            </article>
          ))}
        </div>

      <div ref={floatCardRef} className="ed-work-float-preview" aria-hidden="true">
        {hoveredProject && (
          <>
            <span className="beta-mono-label" style={{ color: 'var(--beta-orange)', display: 'block', marginBottom: '6px' }}>
              {`${hoveredProject.number} // ${hoveredProject.status}`}
            </span>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem', fontWeight: 800, color: 'var(--beta-text)', lineHeight: 1.15, marginBottom: '6px' }}>
              {hoveredProject.title}
            </div>
            <div style={{ fontFamily: 'var(--font-body)', fontSize: '0.8rem', color: 'var(--beta-text-dim)', lineHeight: 1.45 }}>
              {hoveredProject.tagline}
            </div>
          </>
        )}
      </div>

      {selectedProject && (
        <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />
      )}
    </>
  );

  if (embedded) return body;

  return (
    <section id="works" className="beta-section">
      <div className="beta-container">
        <BetaSectionHeading
          index="04"
          topic="WHAT I'VE BUILT"
          rule={`${projects.length} PROJECTS // NO SHARED TEMPLATE`}
          titleWhite="Featured"
          titleOrange="Projects."
          subtitle="A selection of projects spanning full-stack web applications, embedded hardware prototypes, UI design systems, and creative photography."
        />
        {body}
      </div>
    </section>
  );
}
