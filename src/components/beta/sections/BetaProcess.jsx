import React from 'react';
import { HOW_A_PROJECT_RUNS } from '../data/betaData';
import ScrambledText from '../ui/ScrambledText';

export function BetaProcess({ embedded = false }) {
  const body = (
    <>
        {/* ── MANIFESTO (Inspired by decocode.cz screenshot #3: 'WHAT I THINK') ── */}
        <div style={{ marginBottom: 'clamp(48px, 6vw, 84px)' }}>
          {/* Monospace Eyebrow Bar */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderBottom: '1px solid var(--beta-surface-border)',
              paddingBottom: '12px',
              marginBottom: 'var(--space-2xl)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span className="beta-mono-label" style={{ color: 'var(--beta-orange)' }}>
                03
              </span>
              <span className="beta-mono-dim" style={{ color: 'var(--beta-text-muted)' }}>
                /
              </span>
              <span className="beta-mono-label" style={{ color: 'var(--beta-text)' }}>
                WHAT I BELIEVE
              </span>
            </div>
            <span className="beta-mono-dim" style={{ color: 'var(--beta-text-muted)', textTransform: 'uppercase' }}>
              THE FIRST PRINCIPLE
            </span>
          </div>

          <div className="beta-split-asymmetric">
            {/* Left Column: Sub-tag */}
            <div>
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '4px',
                  width: '28px',
                  marginBottom: '16px'
                }}
              >
                <span style={{ height: '3px', background: 'var(--beta-text)', width: '100%' }} />
                <span style={{ height: '3px', background: 'var(--beta-orange)', width: '100%' }} />
              </div>
              <span
                style={{
                  fontFamily: 'var(--font-accent)',
                  fontSize: '0.8rem',
                  letterSpacing: '0.14em',
                  fontWeight: 700,
                  color: 'var(--beta-text-muted)',
                  textTransform: 'uppercase'
                }}
              >
                HARDWARE / SOFTWARE / CREATIVE
              </span>
            </div>

            {/* Right Column: Statement & Editorial Body */}
            <div>
              <h2
                className="beta-display-h1"
                style={{
                  color: 'var(--beta-text)',
                  margin: '0 0 24px 0',
                  lineHeight: 1.05
                }}
              >
                A complex system that cannot explain itself{' '}
                <span className="beta-accent-word">isn't good engineering.</span>
              </h2>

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
                  fontSize: 'clamp(1rem, 1.4vw, 1.25rem)',
                  color: 'var(--beta-text-dim)',
                  lineHeight: 1.7,
                  maxWidth: '780px'
                }}
              >
                Most digital systems are conceptualized by one team, coded by another, and photographed by a third, and you can always see the seams where they meet. I lay out the PCBs, architect the distributed backend, build the frontend interfaces, and direct the visual photography. Every detail is intentional, resilient, and built to stand apart.
              </ScrambledText>
            </div>
          </div>
        </div>

        {/* Horizontal dividing rule between manifesto and process */}
        <div
          style={{
            height: '1px',
            backgroundColor: 'var(--beta-surface-border)',
            marginBottom: 'clamp(40px, 6vw, 72px)'
          }}
        />

        {/* ── PROCESS STEPS (Inspired by decocode.cz screenshot #5: 'HOW I WORK') ── */}
        <div>
          {/* Monospace Eyebrow */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderBottom: '1px solid var(--beta-surface-border)',
              paddingBottom: '12px',
              marginBottom: 'var(--space-lg)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span className="beta-mono-label" style={{ color: 'var(--beta-orange)' }}>
                04
              </span>
              <span className="beta-mono-dim" style={{ color: 'var(--beta-text-muted)' }}>
                /
              </span>
              <span className="beta-mono-label" style={{ color: 'var(--beta-text)' }}>
                HOW I WORK
              </span>
            </div>
            <span className="beta-mono-dim" style={{ color: 'var(--beta-text-muted)', textTransform: 'uppercase' }}>
              FOUR STAGES // ONE RESPONSIBLE ARCHITECT
            </span>
          </div>

          {/* Section Headline */}
          <h2
            className="beta-display-h1"
            style={{ color: 'var(--beta-text)', marginBottom: 'var(--space-2xl)' }}
          >
            How a project <span className="beta-accent-word">actually runs.</span>
          </h2>

          {/* 4 Swiss Column Cards */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: '20px'
            }}
          >
            {HOW_A_PROJECT_RUNS.map((step) => (
              <div
                key={step.number}
                style={{
                  background: 'var(--beta-surface-card)',
                  border: '1px solid var(--beta-surface-border)',
                  borderRadius: '2px',
                  padding: '32px 28px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  minHeight: '260px',
                  transition: 'all var(--beta-duration-normal) var(--beta-ease-out)'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = 'var(--beta-orange)';
                  e.currentTarget.style.transform = 'translateY(-3px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = 'var(--beta-surface-border)';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                <div>
                  <span
                    style={{
                      fontFamily: 'var(--font-accent)',
                      fontSize: '0.74rem',
                      fontWeight: 800,
                      color: 'var(--beta-orange)',
                      letterSpacing: '0.12em',
                      textTransform: 'uppercase'
                    }}
                  >
                    {step.number} / {step.step}
                  </span>

                  <h3
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: '1.75rem',
                      fontWeight: 700,
                      color: 'var(--beta-text)',
                      margin: '12px 0 16px 0',
                      lineHeight: 1.15
                    }}
                  >
                    {step.headline}
                  </h3>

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
                      fontSize: '0.92rem',
                      color: 'var(--beta-text-dim)',
                      lineHeight: 1.65
                    }}
                  >
                    {step.text}
                  </ScrambledText>
                </div>
              </div>
            ))}
          </div>
        </div>
    </>
  );

  if (embedded) return body;

  return (
    <section id="process" className="beta-section--paper">
      <div className="beta-container">
        {body}
      </div>
    </section>
  );
}
