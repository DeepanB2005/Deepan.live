import club from '../assets/projects/club.png';
import res from '../assets/projects/resumeparser.png';
import skillbridge from '../assets/projects/skillbridge.png';
import quickshift from '../assets/projects/quickshift.png';
import spa from '../assets/projects/spa.png';
import gene from '../assets/projects/gene.png';
import cnc from '../assets/projects/cnc.png';
import LightRays from '../components/effects/Lightrays.jsx';

import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useMotionValueEvent, useTransform } from 'framer-motion';
import CircularCarousel from '../components/effects/CircularCarousel.jsx';

const EASE = [0.22, 1, 0.36, 1];
const pad = (n) => String(n).padStart(2, '0');
// Scroll timeline (0 -> 1 across this section's pinned distance).
// AboutPage uses EXPERIENCES_FADE; HomePage uses PROJECTS_FADE / PROJECTS_NAV_TARGET.
// ---------------------------------------------------------------------------
export const PROJECTS_SCREENS = 5.5;          // section height in screens (= scroll length)
export const EXPERIENCES_FADE = [0.06, 0.22]; // Experiences: 1 -> 0
export const PROJECTS_FADE = [0.12, 0.28];    // Projects:    0 -> 1
export const ORBIT_RANGE = [0.32, 0.76];      // orbit spins after the cross-fade
// Projects fades out slowly over the last screen of its scroll, while the
// Achievements page (which overlaps this section) glides in from the left.
export const PROJECTS_EXIT = [0.79, 0.945];   // Projects:    1 -> 0
export const PROJECTS_NAV_TARGET = 0.3;       // where the "Projects" nav link lands

/**
 * Live 0 -> 1 progress of a tall section while its sticky child is pinned.
 * Reads getBoundingClientRect() on every scroll, so it stays correct inside
 * HomePage's pinned wrapper (framer's useScroll target can drift there).
 */
export function useSectionProgress(ref) {
  const progress = useMotionValue(0);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const travel = rect.height - window.innerHeight;
      progress.set(travel > 0 ? Math.min(1, Math.max(0, -rect.top / travel)) : 0);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [ref, progress]);

  return progress;
}

// ---------------------------------------------------------------------------
// EDIT ME: replace with your real projects.
//   date    : shown on page 1 of the card
//   preview : URL of the deployed site, shown in the iframe on page 2.
//             Leave it '' to show the screenshot instead (e.g. GitHub pages
//             and many sites refuse to be embedded in an iframe).
//   github / live : buttons on page 2
//   tags    : tech-stack chips on page 2
// ---------------------------------------------------------------------------
const projects = [
  {
    title: 'CNC Machine Inspection AI Tool',
    date: '2025',
    description:
      'An AI-powered CNC quality inspection system that automates component dimension measurement and tolerance validation using YOLO-based computer vision. Integrates defect detection, OpenCV image processing, and synthetic data generation for reliable automated quality assurance.',
    tags: ['YOLO', 'OpenCV', 'FastAPI', 'React.js', 'Computer Vision'],
    images: [cnc],
    preview: '',
    github: 'https://github.com/DeepanB2005/CNC-output-Inspection-AI-Tool',
    live: 'https://cnc-inspection-tool.netlify.app/',
  },
  {
    title: 'SkillBridge',
    date: '2026',
    description:
      'An AI-powered job and skill recommendation platform that uses Sentence Transformer embeddings for semantic job–candidate matching. Features intelligent resume parsing, personalized job recommendations, recruiter dashboards, and freelancer services, deployed using Docker and Kubernetes.',
    tags: ['MERN', 'Sentence Transformers', 'Docker', 'Kubernetes', 'GenAI'],
    images: [skillbridge],
    preview: '',
    github: 'https://github.com/DeepanB2005/The-Matrixx.git',
    live: 'http://skillbridge-matrixx.vercel.app/',
  },
  {
    title: 'Genomic Surveillance Platform',
    date: '2025',
    description:
      'An AI-driven genomic surveillance platform leveraging DNA-BERT for gene sequence analysis and mutation insights. Provides interactive geographical visualizations and analytical dashboards for tracking disease spread, transmissibility, drug resistance, and mutation patterns.',
    tags: ['DNA-BERT', 'Python', 'Flask', 'React', 'Leaflet', 'AI/ML'],
    images: [gene],
    preview: '',
    github: 'https://github.com/DeepanB2005/Genomic_Surveillance.git',
    live: 'https://genomicsurviellance.vercel.app/',
  },
  {
    title: 'AI Resume Parser & Job Recommendation System',
    date: '2025',
    description:
      'An intelligent resume screening and job recommendation system that extracts candidate information from image-based resumes using Tesseract OCR. Applies machine learning techniques to identify relevant job opportunities and integrates an interactive chatbot for conversational job discovery and recommendations.',
    tags: ['Python', 'Tesseract OCR', 'Machine Learning', 'NLP', 'Chatbot'],
    images: [res],
    preview: '',
    github: 'https://github.com/DeepanB2005/ResumeScreener.git',
    live: 'https://resumeapp123.netlify.app/',
  },
  {
    title: 'ClubSync – College Club & Event Management',
    date: '2025',
    description:
      'A full-stack college club management platform that streamlines club operations, event organization, and student engagement. Features dedicated admin, club leader, and student dashboards with club creation, event management, membership requests, member administration, and profile management.',
    tags: ['React', 'Node.js', 'Express.js', 'MongoDB', 'MERN'],
    images: [club],
    preview: '',
    github: 'https://github.com/DeepanB2005/Club-Sync.git',
    live: 'https://club-events.vercel.app/',
  },
  {
    title: 'QuickShift – On-Demand Service Marketplace',
    date: '2025',
    description:
      'A MERN-stack service marketplace connecting customers with skilled blue-collar professionals for on-demand services such as home repairs and moving assistance. Designed to simplify service discovery, worker connections, and booking through a responsive web and mobile-friendly experience.',
    tags: ['React', 'Node.js', 'Express.js', 'MongoDB', 'Firebase', 'Leaflet'],
    images: [quickshift],
    preview: '',
    github: 'https://github.com/DeepanB2005/QuickShift.git',
    live: 'https://quick-shift-net.vercel.app/',
  },
];
// Map the project data onto the shape CircularCarousel expects.
const orbitItems = projects.map((p) => ({
  title: p.title,
  date: p.date,
  description: p.description,
  image: p.images[0],
  preview: p.preview,
  git: p.github,
  live: p.live,
  stack: p.tags,
}));

// Deterministic floating particles (no Math.random -> stable between renders).
const PARTICLES = Array.from({ length: 18 }, (_, i) => {
  const r = (n) => {
    const x = Math.sin(i * 999 + n * 77) * 10000;
    return x - Math.floor(x);
  };
  return {
    left: r(1) * 100,
    top: r(2) * 100,
    size: 2 + r(3) * 3,
    duration: 6 + r(4) * 8,
    delay: r(5) * 5,
    drift: 20 + r(6) * 50,
    pink: r(7) > 0.7,
  };
});

/**
 * `progress` (optional): 0 -> 1 MotionValue supplied by AboutPage so Experiences
 * fades out in sync. Used standalone, it measures itself.
 */
function ProjectsPage({ progress: progressProp }) {
  const sectionRef = useRef(null);
  const controlsRef = useRef(null); // receives { goTo(index) } from the carousel
  const ownProgress = useSectionProgress(sectionRef);
  const progress = progressProp ?? ownProgress;

  const [shown, setShown] = useState(false);
  const [active, setActive] = useState(0);
  const [entryKey, setEntryKey] = useState(0);
  const wasVisible = useRef(false);

  // Cross-fade in: invisible while Experiences is still on screen.
  const reveal = useTransform(progress, PROJECTS_FADE, [0, 1]);
  // Slow fade-out at the end (opacity + gentle zoom-out + blur).
  const exit = useTransform(progress, PROJECTS_EXIT, [1, 0], { clamp: true });
  const opacity = useTransform([reveal, exit], ([a, b]) => a * b);
  const exitScale = useTransform(exit, [0, 1], [0.92, 1]);
  const exitBlur = useTransform(exit, [0, 1], ['blur(14px)', 'blur(0px)']);
  const revealPointer = useTransform(opacity, (v) => (v > 0.5 ? 'auto' : 'none'));
  const revealVisibility = useTransform(opacity, (v) => (v > 0.001 ? 'visible' : 'hidden'));

  // 0 -> 1 while the orbit turns (drives the HUD progress line)
  const orbitLocal = useTransform(progress, ORBIT_RANGE, [0, 1], { clamp: true });

  // Mount the carousel when the fade starts (and remount when you scroll back
  // up and down again). Its angle comes straight from `progress`.
  useMotionValueEvent(opacity, 'change', (v) => {
    const visible = v > 0.001;
    setShown(visible);
    if (visible && !wasVisible.current) setEntryKey((key) => key + 1);
    wasVisible.current = visible;
  });
  useEffect(() => {
    const visible = opacity.get() > 0.001;
    setShown(visible);
    wasVisible.current = visible;
    if (visible) setEntryKey((key) => key + 1);
  }, [opacity]);

  const particles = useMemo(() => PARTICLES, []);
  const current = projects[active] ?? projects[0];

  return (
    <section
      ref={sectionRef}
      id="projects"
      className="pointer-events-none relative w-full text-white"
      style={{ height: `${PROJECTS_SCREENS * 100}vh` }}
    >
      <motion.div
        className="sticky top-0 flex h-screen w-full flex-col items-center justify-center overflow-hidden"
        style={{ opacity, scale: exitScale, filter: exitBlur, visibility: revealVisibility, pointerEvents: revealPointer }}
      >
        {/* ---------- background ---------- */}
        <div className="pointer-events-none absolute inset-0 z-0">
          <LightRays
            raysOrigin="top-center"
            raysColor="#a4f8f4"
            raysSpeed={1}
            lightSpread={0.12}
            rayLength={3.6}
            glow={0.7}
            haze={0.75}
            followMouse={false}
            mouseInfluence={0.15}
            rayDensity={1}
            tilt={0}
            raySharpness={0.15}
            atmosphere={1}
            intensity={0.8}
            fadeDistance={1}
            saturation={1}
            noiseAmount={0}
            distortion={0}
            pulsating={false}
            cursorShadow
            clickPulse
            intro
            lightMode={false}
          />
        </div>

        {/* faint grid, fading out towards the edges */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.045) 1px, transparent 1px)',
            backgroundSize: '56px 56px',
            WebkitMaskImage: 'radial-gradient(ellipse at center, black 25%, transparent 72%)',
            maskImage: 'radial-gradient(ellipse at center, black 25%, transparent 72%)',
          }}
        />

        {/* drifting aurora blobs
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 top-1/4 h-80 w-80 rounded-full bg-cyan-400/15 blur-3xl"
          animate={{ x: [0, 80, 0], y: [0, -40, 0], scale: [1, 1.2, 1] }}
          transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 bottom-1/4 h-96 w-96 rounded-full bg-pink-400/10 blur-3xl"
          animate={{ x: [0, -90, 0], y: [0, 50, 0], scale: [1.1, 0.9, 1.1] }}
          transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
        /> */}

        {/* floating particles */}
        {shown &&
          particles.map((p, i) => (
            <motion.span
              key={i}
              aria-hidden="true"
              className={`pointer-events-none absolute rounded-full ${p.pink ? 'bg-pink-300' : 'bg-cyan-300'}`}
              style={{ left: `${p.left}%`, top: `${p.top}%`, width: p.size, height: p.size }}
              animate={{ y: [0, -p.drift, 0], opacity: [0.1, 0.65, 0.1] }}
              transition={{ duration: p.duration, delay: p.delay, repeat: Infinity, ease: 'easeInOut' }}
            />
          ))}

        {/* ---------- heading ---------- */}
        <motion.div
          key={`projects-heading-${entryKey}`}
          initial={{ opacity: 0, y: -30, filter: 'blur(10px)' }}
          animate={
            shown
              ? { opacity: 1, y: 0, filter: 'blur(0px)' }
              : { opacity: 0, y: -30, filter: 'blur(10px)' }
          }
          transition={{ duration: 0.9, ease: EASE }}
          className="absolute left-0 right-0 z-20 top-[clamp(1.25rem,3.5vh,3.5rem)] text-center"
        >
          <div className="mb-3 flex items-center justify-center gap-4">
            <motion.span
              className="h-px bg-gradient-to-r from-transparent to-cyan-300/70"
              initial={{ width: 0 }}
              animate={{ width: shown ? 56 : 0 }}
              transition={{ duration: 1, delay: 0.3, ease: EASE }}
            />
            <p className="font-caveat italic !text-2xl tracking-[0.3em] text-cyan-300/80">Selected Work</p>
            <motion.span
              className="h-px bg-gradient-to-l from-transparent to-cyan-300/70"
              initial={{ width: 0 }}
              animate={{ width: shown ? 56 : 0 }}
              transition={{ duration: 1, delay: 0.3, ease: EASE }}
            />
          </div>
          <motion.h2
            className="bg-clip-text text-4xl font-bold tracking-tight text-transparent md:text-6xl p-2"
            style={{
              backgroundImage: 'linear-gradient(90deg,#ffffff,#7ffcf5,#ffb3c1,#ffffff)',
              backgroundSize: '200% 100%',
              WebkitBackgroundClip: 'text',
            }}
            animate={{ backgroundPosition: ['0% 50%', '200% 50%'] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
          >
            Projects
          </motion.h2>
        </motion.div>

        {/* ---------- carousel ---------- */}
        <motion.div
          className="absolute left-0 right-0 z-10 top-[clamp(7.5rem,15vh,10rem)] bottom-[5.75rem] w-full"
          initial={{ opacity: 0, scale: 0.94 }}
          animate={shown ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.94 }}
          transition={{ duration: 1, ease: EASE }}
        >
          {shown && (
            <CircularCarousel
              items={orbitItems}
              preset="orbit"
              // the orbit is driven by this section's scroll progress, no auto spin
              progress={progress}
              scrollRef={sectionRef}
              controlsRef={controlsRef}
              range={ORBIT_RANGE}
              cardWidth={400}
              cardHeight={450}
              gap={60}
              snap
              captions={false}
              depthFade={0.58}
              cornerRadius={22}
              onChange={setActive}
            />
          )}
        </motion.div>

        {/* ---------- HUD: current project, dots, orbit progress ---------- */}
        <motion.div
          className="absolute bottom-4 z-20 left-1/2 flex w-full max-w-2xl -translate-x-1/2 flex-col items-center gap-3 px-6"
          initial={{ opacity: 0, y: 20 }}
          animate={shown ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.8, delay: 0.25, ease: EASE }}
        >
          <div className="flex h-7 items-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={active}
                initial={{ opacity: 0, y: 12, filter: 'blur(6px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -12, filter: 'blur(6px)' }}
                transition={{ duration: 0.35, ease: EASE }}
                className="flex items-baseline gap-3"
              >
                <span className="font-mono text-sm tabular-nums text-cyan-300">
                  {pad(active + 1)}
                  <span className="text-white/30"> / {pad(projects.length)}</span>
                </span>
                <span className="text-lg font-semibold tracking-tight">{current.title}</span>
                <span className="hidden items-center gap-1.5 md:flex">
                  {current.tags.slice(0, 3).map((t) => (
                    <span
                      key={t}
                      className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] uppercase tracking-wider text-white/60"
                    >
                      {t}
                    </span>
                  ))}
                </span>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="flex items-center gap-2">
            {projects.map((p, i) => (
              <button
                key={p.title}
                type="button"
                aria-label={`Show ${p.title}`}
                onClick={() => controlsRef.current?.goTo(i)}
                className="group relative flex h-4 items-center"
              >
                <span
                  className={`block h-1.5 rounded-full transition-all duration-500 ${
                    i === active
                      ? 'w-8 bg-cyan-300 shadow-[0_0_12px_rgba(39,255,243,0.8)]'
                      : 'w-1.5 bg-white/25 group-hover:w-3 group-hover:bg-white/60'
                  }`}
                />
              </button>
            ))}
          </div>

          <div className="h-[2px] w-full overflow-hidden rounded-full bg-white/10">
            <motion.div
              className="h-full origin-left bg-gradient-to-r from-cyan-300 via-cyan-200 to-pink-300"
              style={{ scaleX: orbitLocal }}
            />
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}

export default ProjectsPage;