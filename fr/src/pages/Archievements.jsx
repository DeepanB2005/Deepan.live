import { useEffect, useRef, useState } from 'react';
import { motion, useTransform, useMotionValueEvent } from 'framer-motion';
import FlexCarousel from '../components/effects/Flexcarosel.jsx';
import LightRays from '../components/effects/Lightwater.jsx';
import { composeAchievementCard } from '../components/effects/achievementCard.js';
import { useSectionProgress } from './Projects.jsx';

import a1 from '../assets/a1.jpeg';
import a2 from '../assets/a2.jpeg';
import a3 from '../assets/a3.jpg';
import clg from '../assets/clg.png';
// import cert1 from '../assets/cert-electrothon.jpg';   // <- add your certificate images and
// import cert2 from '../assets/cert-techvortex.jpg';    //    use them as certificateImage below
// import cert3 from '../assets/cert-hackvotrix.jpg';

const EASE = [0.22, 1, 0.36, 1];

const ACHIEVEMENTS_SCREENS = 6.5;
// This section starts OVERLAP screens before Projects ends, pinned and
// transparent, so it can fade in on top of the fading Projects page.
const ACHIEVEMENTS_OVERLAP = 2;
const ACHIEVEMENTS_FADE = [0.05, 0.17]; // slides in from the left
const PROJECTS_OUT_FADE = ACHIEVEMENTS_FADE;

// Where the carousel travels (0 -> 1 of this section's scroll), after the fade-in.
const CAROUSEL_RANGE = [0.2, 0.9];

// EDIT ME.
// kind: 'winner' | 'runner' | 'prize' | 'leadership'  (picks the accent colour)
// prizeImage / certificateImage / gitUrl / org are all optional.
const achievements = [
  {
    id: 'electrothon',
    kind: 'winner',
    rank: 'Winner',
    year: '2026',
    title: 'AI-Powered CNC Machine Inspection Tool',
    competition: 'Electrothon 24-Hour Hackathon',
    description: 'Developed an AI-powered tool for inspecting CNC machines, built end-to-end within a 24-hour hackathon.',
    gitUrl: 'https://github.com/your-username/cnc-inspection', // TODO real link
    prizeImage: a2,
    certificateImage: null, // cert2
  },

  {
    id: 'hacksphere',
    kind: 'runner',
    rank: 'Runner-up',
    year: '2026',
    title: 'Runner-Up Finish',
    competition: 'HackSphere 24-Hour Hackathon',
    description: 'Finished as runner-up at the 24-hour HackSphere hackathon.',
    gitUrl: '', // optional
    prizeImage: null,
    certificateImage: null,
  },

  {
    id: 'techvortex',
    kind: 'winner',
    rank: 'Winner',
    year: '2026',
    title: '1st Place- 24-Hour Hackathon',
    competition: 'Techvortex 24-Hour Hackathon',
    description: 'Aerial Crop Segmentation CV Model: Built a computer-vision model that segments crops from aerial imagery, developed in 24 hours.',
    gitUrl: 'https://github.com/your-username/crop-segmentation', // TODO real link
    prizeImage: a1,
    certificateImage: null, // cert1
  },
    {
    id: 'technical-head',
    kind: 'leadership',
    rank: 'Leadership',
    year: 'Present',
    title: 'Technical Head',
    competition: 'Artificial Intelligence Club',
    org: 'Kongu Engineering College',
    description: 'Leading the technical direction of the Artificial Intelligence Club at Kongu Engineering College.',
    prizeImage: null,
    certificateImage: clg,
  },
  {
    id: 'placement-coordinator',
    kind: 'leadership',
    rank: 'Leadership',
    year: '2025 – Present',
    title: 'Placement Coordinator',
    competition: 'Department of Artificial Intelligence',
    org: 'Kongu Engineering College',
    description: 'Coordinating placement activities for the Department of Artificial Intelligence at Kongu Engineering College.',
    prizeImage: null,
    certificateImage: null,
  },
    {
    id: 'hackvotrix',
    kind: 'winner',
    rank: 'Winner',
    year: '2025',
    title: 'Genomic Surveillance Platform',
    competition: 'Hackvotrix Hackathon',
    description: 'Developed a genomic surveillance platform and took the top spot at the hackathon.',
    gitUrl: 'https://github.com/your-username/genomic-surveillance', // TODO real link
    prizeImage: a3,
    certificateImage: null, // cert3
  },
  {
    id: 'techno-task',
    kind: 'prize',
    rank: 'First Prize',
    year: '2025',
    title: 'Front-End Web Development Competition',
    competition: 'TechNo Task',
    description: 'Won first prize in the front-end web development competition.',
    gitUrl: '', // optional
    prizeImage: null,
    certificateImage: null,
  },
];

function AchievementsPage({ progress: progressProp }) {
  const sectionRef = useRef(null);
  const ownProgress = useSectionProgress(sectionRef);
  const progress = progressProp ?? ownProgress;

  const reveal = useTransform(progress, ACHIEVEMENTS_FADE, [0, 1]);
  const revealX = useTransform(progress, ACHIEVEMENTS_FADE, [-260, 0]);
  const revealBlur = useTransform(progress, ACHIEVEMENTS_FADE, ['blur(14px)', 'blur(0px)']);
  const pointer = useTransform(reveal, (v) => (v > 0.5 ? 'auto' : 'none'));
  const visibility = useTransform(reveal, (v) => (v > 0 ? 'visible' : 'hidden'));

  // Paint each achievement into a card image once, then hand them to the carousel.
  const [cards, setCards] = useState(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await document.fonts?.ready;
        const srcs = await Promise.all(achievements.map(composeAchievementCard));
        if (cancelled) return;
        setCards(
          achievements.map((a, i) => ({
            src: srcs[i],
            alt: `${a.rank}: ${a.title}, ${a.competition}`,
            title: '',
            description: '',
            plain: true, // tells FlexCarousel not to paint its own text overlay
          }))
        );
      } catch (err) {
        console.error('Failed to build achievement cards', err);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const [entryKey, setEntryKey] = useState(0);
  const wasVisible = useRef(false);

  useMotionValueEvent(reveal, 'change', (value) => {
    const visible = value > 0.01;
    if (visible && !wasVisible.current) {
      setEntryKey((key) => key + 1);
    }
    wasVisible.current = visible;
  });

  useEffect(() => {
    const visible = reveal.get() > 0.01;
    wasVisible.current = visible;
    if (visible) setEntryKey((key) => key + 1);
  }, [reveal]);

  const current = achievements[activeIndex] ?? achievements[0];

  return (
    <section
      ref={sectionRef}
      id="achievements"
      className="pointer-events-none relative w-full text-white"
      style={{
        height: `${ACHIEVEMENTS_SCREENS * 100}vh`,
        marginTop: `-${ACHIEVEMENTS_OVERLAP * 100}vh`,
      }}
    >
      <motion.div
        className="sticky top-0 z-40 flex h-screen w-full flex-col items-center overflow-hidden"
        style={{ opacity: reveal, x: revealX, filter: revealBlur, pointerEvents: pointer, visibility }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0"
          style={{ background: '#030506' }}
        >
          <LightRays
            raysOrigin="top-left"
            raysColor="#43fbf1"
            raysSpeed={0.5}
            lightSpread={1}
            rayLength={3}
            glow={0.6}
            haze={0.5}
            followMouse
            mouseInfluence={0.1}
            rayDensity={1.6}
            tilt={0}
            raySharpness={0.5}
            atmosphere={0.7}
            intensity={1}
            fadeDistance={1}
            saturation={1}
            noiseAmount={0}
            distortion={0.12}
            cursorShadow
            clickPulse
            intro
            introDuration={4.5}
            lightMode={false}
          />
        </div>

        <motion.div
          key={`achievements-heading-${entryKey}`}
          className="pointer-events-none absolute left-0 right-0 top-[clamp(1.25rem,3.5vh,3.5rem)] z-20 text-center"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: EASE }}
        >
          <p className="mb-2 font-caveat text-2xl italic tracking-[0.3em] text-cyan-300/80">
            Highlights
          </p>
          <h2 className="bg-gradient-to-r from-white via-cyan-200 to-pink-200 bg-clip-text p-2 text-4xl font-bold tracking-tight text-transparent md:text-6xl">
            Achievements
          </h2>
        </motion.div>

        {/* full-page carousel, driven by this section's scroll */}
        <div className="absolute inset-0 z-10">
          {cards && (
            <FlexCarousel
              key={`achievements-carousel-${entryKey}`}
              items={cards}
              preset="ribbon"
              intro="rise"
              cardHeight={0.45}
              gap={24}
              squeeze={0.12}
              focusOnClick={true}
              captions={false}
              overlay
              fit="natural"
              radius={22}
              lensWidth={0.9}
              lensHeight={0.9}
              tilt={0}
              roundness={1}
              bend={0.34}
              reach={0.34}
              curl="twist"
              dispersion={0.7}
              liquid={1}
              followCursor={false}
              autoplay={true}
              captureWheel={true}
              progress={progress}
              range={CAROUSEL_RANGE}
              onChange={(index) => setActiveIndex(index)}
            />
          )}
        </div>

        {/* clickable link bar for the centred card (the canvas itself can't hold links) */}
        {cards && (
          <div className="pointer-events-none absolute inset-x-0 bottom-[clamp(1rem,4vh,3rem)] z-30 flex justify-center px-4">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: EASE }}
              className="pointer-events-auto flex items-center gap-3 rounded-full border border-cyan-300/25 bg-black/45 py-2 pl-5 pr-2 backdrop-blur-md"
            >
              <span className="text-xs tabular-nums tracking-widest text-cyan-200/70">
                {String(activeIndex + 1).padStart(2, '0')} / {String(achievements.length).padStart(2, '0')}
              </span>
              <span className="max-w-[46vw] truncate text-sm text-white/85">{current.competition}</span>
              {current.gitUrl ? (
                <a
                  href={current.gitUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full bg-gradient-to-r from-cyan-300 to-pink-300 px-4 py-1.5 text-sm font-semibold text-black transition hover:brightness-110"
                >
                  View on GitHub ↗
                </a>
              ) : (
                <span className="rounded-full border border-white/15 px-4 py-1.5 text-sm text-white/60">
                  {current.rank}
                </span>
              )}
            </motion.div>
          </div>
        )}
      </motion.div>
    </section>
  );
}

export default AchievementsPage;