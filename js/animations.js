/**
 * Chettinad Thirumanam — GSAP & ScrollTrigger Choreography
 * Handles 3D carved wooden door reveal, floating flower petals, kolam line-drawing,
 * layered parallax scrolling, and staggered architectural reveals.
 */
(function () {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const entrance = document.getElementById('entrance-screen');
  const openBtn = document.getElementById('open-invitation-btn');
  const doorLeft = document.getElementById('door-left');
  const doorRight = document.getElementById('door-right');
  const plaque = document.getElementById('entrance-plaque');
  const petalsLayer = document.getElementById('petals-layer');

  let hasOpened = false;

  /* ------------------------------------------------------------------------
     1. Prepare SVG Kolam Strokes for Gradual Drawing
     ------------------------------------------------------------------------ */
  function prepareKolamPaths(scope) {
    const paths = scope.querySelectorAll('.kolam-stroke');
    paths.forEach((el) => {
      try {
        const len = el.getTotalLength ? el.getTotalLength() : 420;
        el.style.strokeDasharray = `${len}`;
        el.style.strokeDashoffset = prefersReducedMotion ? '0' : `${len}`;
      } catch (_) {
        // Fallback if geometry cannot be measured
      }
    });
    return paths;
  }

  function animateEntranceKolam() {
    if (!entrance || prefersReducedMotion || !window.gsap) return;
    const paths = prepareKolamPaths(entrance);
    gsap.to(paths, {
      strokeDashoffset: 0,
      duration: 2.4,
      stagger: 0.16,
      ease: 'power2.out'
    });
  }

  /* ------------------------------------------------------------------------
     2. Subtle Floating Flower Petals (Jasmine Ivory & Marigold Gold)
     ------------------------------------------------------------------------ */
  function startPetals() {
    if (!petalsLayer || prefersReducedMotion || !window.gsap) return;
    const colors = [
      'linear-gradient(135deg, #FFFDF5, #F7E8C4)', // Jasmine
      'linear-gradient(135deg, #F4C430, #E87A14)', // Marigold
      'linear-gradient(135deg, #F8BBD0, #D9536F)'  // Rose / Lotus petal
    ];

    const count = window.innerWidth < 640 ? 12 : 20;
    for (let i = 0; i < count; i += 1) {
      const petal = document.createElement('span');
      petal.className = 'petal';
      petal.style.background = colors[i % colors.length];
      petal.style.left = `${Math.random() * 100}%`;
      const scale = 0.65 + Math.random() * 0.65;
      petal.style.transform = `scale(${scale})`;
      petalsLayer.appendChild(petal);

      const fallDuration = 10 + Math.random() * 9;
      gsap.fromTo(
        petal,
        {
          y: -40 - Math.random() * 140,
          x: 0,
          rotation: Math.random() * 180,
          opacity: 0
        },
        {
          y: window.innerHeight + 80,
          x: (Math.random() - 0.5) * 140,
          rotation: `+=${180 + Math.random() * 240}`,
          opacity: 0.78,
          duration: fallDuration,
          delay: Math.random() * 8,
          repeat: -1,
          ease: 'none',
          modifiers: {
            opacity: (val) => val
          }
        }
      );
    }
  }

  /* ------------------------------------------------------------------------
     3. Staggered Courtyard Hero Reveal & ScrollTrigger Choreography
     ------------------------------------------------------------------------ */
  function initMainScrollExperience() {
    const heroStaggers = document.querySelectorAll('.hero-stagger');
    const heroMedallion = document.querySelector('.hero-arch-medallion');

    if (prefersReducedMotion || !window.gsap) {
      document.querySelectorAll('.kolam-stroke').forEach((el) => {
        el.style.strokeDashoffset = '0';
      });
      return;
    }

    if (window.ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);
    }

    // Hero subtle settle without snapping opacity to 0 after crossfade
    if (heroMedallion) {
      gsap.from(heroMedallion, {
        y: 14,
        scale: 0.985,
        duration: 0.85,
        ease: 'power2.out'
      });
    }

    if (heroStaggers.length) {
      gsap.from(heroStaggers, {
        y: 12,
        duration: 0.7,
        stagger: 0.08,
        ease: 'power2.out'
      });
    }

    // Layered Parallax on Courtyard Background & Carved Pillars
    const heroBg = document.getElementById('hero-parallax-bg');
    if (heroBg && window.ScrollTrigger) {
      gsap.to(heroBg, {
        yPercent: 14,
        ease: 'none',
        scrollTrigger: {
          trigger: '#courtyard-hero',
          start: 'top top',
          end: 'bottom top',
          scrub: true
        }
      });

      gsap.to('.hero-pillar--left', {
        yPercent: -8,
        ease: 'none',
        scrollTrigger: {
          trigger: '#courtyard-hero',
          start: 'top top',
          end: 'bottom top',
          scrub: true
        }
      });

      gsap.to('.hero-pillar--right', {
        yPercent: -8,
        ease: 'none',
        scrollTrigger: {
          trigger: '#courtyard-hero',
          start: 'top top',
          end: 'bottom top',
          scrub: true
        }
      });
    }

    // Smooth Scroll-Triggered Section Reveals
    document.querySelectorAll('.reveal-up').forEach((el) => {
      gsap.from(el, {
        y: 34,
        opacity: 0,
        duration: 0.95,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 84%',
          once: true
        }
      });
    });

    // Gradual Kolam Drawing in Blessings & Closing Sections
    ['#blessings', '#closing'].forEach((selector) => {
      const sec = document.querySelector(selector);
      if (!sec) return;
      const paths = prepareKolamPaths(sec);
      if (!paths.length) return;
      gsap.to(paths, {
        strokeDashoffset: 0,
        duration: 2.2,
        stagger: 0.14,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: sec,
          start: 'top 76%',
          once: true
        }
      });
    });

    // Countdown niches gentle stagger
    const niches = document.querySelectorAll('.countdown-niche');
    if (niches.length) {
      gsap.from(niches, {
        y: 26,
        scale: 0.95,
        opacity: 0,
        duration: 0.8,
        stagger: 0.12,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: '#countdown-grid',
          start: 'top 85%',
          once: true
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     4. Grand 3D Door Opening Transition (glitch-free & GPU composited)
     ------------------------------------------------------------------------ */
  function openInvitation() {
    if (hasOpened) return;
    hasOpened = true;

    if (window.ChettinadAudio) {
      window.ChettinadAudio.startAfterInteraction();
    }

    if (prefersReducedMotion || !window.gsap) {
      document.body.classList.remove('is-locked');
      if (entrance) entrance.classList.add('is-opened');
      initMainScrollExperience();
      return;
    }

    openBtn.disabled = true;

    const tl = gsap.timeline({
      onComplete: () => {
        document.body.classList.remove('is-locked');
        if (entrance) entrance.classList.add('is-opened');
        if (window.ScrollTrigger) ScrollTrigger.refresh();
      }
    });

    // 1. Fade & hide plaque completely BEFORE doors swing so 3D planes never intersect
    tl.to(plaque, {
      opacity: 0,
      scale: 0.95,
      duration: 0.4,
      ease: 'power2.inOut',
      onComplete: () => {
        if (plaque) plaque.style.visibility = 'hidden';
      }
    });

    // 2. Swing carved Burma teakwood doors open cleanly to +/-88deg (zero backface pop)
    tl.to(
      doorLeft,
      {
        rotateY: -88,
        duration: 1.35,
        ease: 'power2.inOut',
        force3D: true
      },
      '-=0.05'
    );

    tl.to(
      doorRight,
      {
        rotateY: 88,
        duration: 1.35,
        ease: 'power2.inOut',
        force3D: true
      },
      '<'
    );

    // 3. Reveal courtyard glow through the open doorway
    tl.to(
      '.portal-reveal-backdrop',
      {
        opacity: 0.9,
        duration: 1.0,
        ease: 'power2.out'
      },
      '<0.15'
    );

    // 4. Crossfade cleanly into the full Courtyard Hero without scaling fixed container
    tl.to(
      entrance,
      {
        opacity: 0,
        duration: 0.65,
        ease: 'power2.inOut',
        onStart: () => {
          initMainScrollExperience();
        }
      },
      '-=0.35'
    );

    tl.set(entrance, { visibility: 'hidden' });
  }

  /* Update onComplete so initMainScrollExperience isn't called twice */

  if (openBtn) {
    openBtn.addEventListener('click', openInvitation);
  }

  // Boot initial entrance animations once DOM is ready
  window.addEventListener('DOMContentLoaded', () => {
    animateEntranceKolam();
    startPetals();
  });
})();

