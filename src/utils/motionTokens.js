/**
 * Centralized GSAP motion tokens for consistent editorial choreography.
 */
export const motionTokens = {
  ease: {
    butter: 'power3.out',
    elastic: 'elastic.out(1, 0.5)',
    expo: 'expo.out',
    elute: 'power4.out',
  },
  duration: {
    fast: 0.25,
    enter: 0.65,
    reveal: 0.85,
    transition: 0.95,
    slow: 1.2,
  },
  stagger: {
    fast: 0.03,
    line: 0.08,
    word: 0.04,
  },
};

export default motionTokens;
