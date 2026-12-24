import { useLayoutEffect, useRef, useState } from 'react';
import { ArrowRight, Camera, MousePointer2, Pause, Play, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { gsap, ScrollTrigger } from '../animations/gsap';
import { PremiumDonutCanvas } from '../components/premium/PremiumDonutCanvas';
import { buttonClasses } from '../components/ui/Button';
import { Reveal } from '../components/ui/Reveal';
import { SplitText } from '../components/ui/SplitText';
import { getPremiumFlavor, premiumFlavors } from '../data/premium';
import type { PremiumVariant } from '../data/premium';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { cn } from '../utils/format';

const storySteps = [
  { title: 'La pâte respire', text: 'La silhouette s’irrégularise et la caméra suit la matière sans coupure.' },
  { title: 'Le glaçage en profondeur', text: 'Les coulures et les reflets changent d’échelle avec la progression du scroll.' },
  { title: 'Les toppings en orbite', text: 'Les ingrédients changent de profondeur pour créer une parallaxe gourmande.' },
];

export const PremiumExperiencePage = () => {
  const [activeVariant, setActiveVariant] = useState<PremiumVariant>('strawberry-dream');
  const [reduceMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [isPlaying, setIsPlaying] = useState(!reduceMotion);
  const [storyCameraDistance, setStoryCameraDistance] = useState(6.5);
  const [glazeProgress, setGlazeProgress] = useState(1);
  const heroRef = useRef<HTMLElement>(null);
  const storyRef = useRef<HTMLElement>(null);
  const constellationRef = useRef<HTMLElement>(null);
  const flavor = getPremiumFlavor(activeVariant);
  const titleParts = flavor.name.split(' ');

  useDocumentTitle('Expérience 3D — RONDE NOIRE', 'Six donuts premium en modèles GLB, animations interactives et démonstration web.');

  useLayoutEffect(() => {
    const hero = heroRef.current;
    if (!hero || reduceMotion) return;
    const context = gsap.context(() => {
      gsap.fromTo('.premium-hero-visual', { opacity: 0, scale: 0.78, rotation: -8 }, { opacity: 1, scale: 1, rotation: 0, duration: 1.15, ease: 'power3.out' });
      gsap.fromTo('.premium-hero-copy', { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 0.9, delay: 0.12, ease: 'power3.out' });
      gsap.to('.premium-hero-color', { backgroundColor: flavor.background, duration: 0.8, ease: 'power2.out' });
    }, heroRef);
    return () => context.revert();
  }, [activeVariant, flavor.background, reduceMotion]);

  useLayoutEffect(() => {
    const story = storyRef.current;
    if (!story || reduceMotion) return;
    const context = gsap.context(() => {
      gsap.to('.premium-story-visual', {
        xPercent: 10,
        yPercent: -8,
        rotation: 6,
        scale: 1.08,
        ease: 'none',
        scrollTrigger: { trigger: story, start: 'top bottom', end: 'bottom top', scrub: 1 },
      });
      ScrollTrigger.create({
        trigger: story,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (self) => setStoryCameraDistance(6.5 - self.progress * 2.2),
      });
    }, storyRef);
    return () => context.revert();
  }, [reduceMotion]);

  useLayoutEffect(() => {
    const story = storyRef.current;
    if (!story) return;
    const context = gsap.context(() => {
      gsap.to('.premium-story-color', { backgroundColor: flavor.accent, duration: 0.8, ease: 'power2.out' });
    }, storyRef);
    return () => context.revert();
  }, [flavor.accent]);

  useLayoutEffect(() => {
    const constellation = constellationRef.current;
    if (!constellation || reduceMotion) return;
    const context = gsap.context(() => {
      gsap.to('.premium-float-a', { y: -54, rotation: 5, ease: 'none', scrollTrigger: { trigger: constellation, start: 'top bottom', end: 'bottom top', scrub: 1 } });
      gsap.to('.premium-float-b', { y: 42, rotation: -6, ease: 'none', scrollTrigger: { trigger: constellation, start: 'top bottom', end: 'bottom top', scrub: 1.2 } });
      gsap.to('.premium-float-c', { y: -30, rotation: 4, ease: 'none', scrollTrigger: { trigger: constellation, start: 'top bottom', end: 'bottom top', scrub: 0.8 } });
    }, constellationRef);
    return () => context.revert();
  }, [reduceMotion]);

  return (
    <>
      <section ref={heroRef} className="relative overflow-hidden bg-chocolate-black text-cream">
        <div className="premium-hero-color absolute inset-0 opacity-70" style={{ backgroundColor: '#F6C6D2' }} />
        <div className="absolute inset-0 bg-gradient-to-r from-chocolate-black/90 via-chocolate-black/45 to-chocolate-black/10" />
        <div className="section-shell relative grid min-h-[92vh] items-center gap-10 py-16 lg:grid-cols-12 lg:py-20">
          <div className="premium-hero-copy lg:col-span-7 lg:pr-8">
            <p className="eyebrow mb-6 flex items-center gap-3 text-caramel"><Sparkles className="h-4 w-4" /> Expérience 3D · six saveurs</p>
            <h1 className="display-title text-[clamp(3.5rem,8vw,8rem)]" aria-label={flavor.name}>
              <SplitText key={`${activeVariant}-first`} text={titleParts[0]} />
              <span className="block italic text-caramel"><SplitText key={`${activeVariant}-second`} text={titleParts.slice(1).join(' ')} delay={0.14} /></span>
            </h1>
            <p className="mt-7 max-w-xl text-base leading-7 text-cream/70 sm:text-lg">{flavor.description}</p>
            <p className="mt-4 text-xs font-bold uppercase tracking-[0.2em] text-cream/45">{flavor.toppingLabel} · modèles GLB de démonstration</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to="/boutique" className={buttonClasses('light', 'lg')}>Découvrir la boutique <ArrowRight className="h-4 w-4" /></Link>
              <button type="button" onClick={() => setIsPlaying((playing) => !playing)} className={buttonClasses('ghost', 'lg', 'border border-cream/30 text-cream hover:bg-cream hover:text-chocolate-black')} aria-pressed={!isPlaying}>
                {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                {isPlaying ? 'Mettre en pause' : 'Reprendre les animations'}
              </button>
            </div>
          </div>
          <div className="premium-hero-visual relative h-[28rem] lg:col-span-5 lg:h-[42rem]">
            <PremiumDonutCanvas variant={activeVariant} animated={isPlaying} label={`${flavor.name} — expérience 3D interactive`} />
            <div className="pointer-events-none absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-cream/85 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.16em] text-chocolate-black">
              <MousePointer2 className="h-3.5 w-3.5" /> Souris & scroll interactifs
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-chocolate-black/10 bg-cream py-6" aria-label="Choix de la saveur">
        <div className="section-shell flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <p className="eyebrow text-chocolate-milk">Choisir une saveur</p>
          <div className="flex flex-wrap gap-2">
            {premiumFlavors.map((item) => (
              <button
                key={item.slug}
                type="button"
                onClick={() => setActiveVariant(item.slug)}
                aria-pressed={activeVariant === item.slug}
                className={cn('inline-flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-semibold transition', activeVariant === item.slug ? 'border-chocolate-black bg-chocolate-black text-cream' : 'border-chocolate-black/15 hover:bg-beige/60')}
              >
                <span className="h-3 w-3 rounded-full border border-chocolate-black/10" style={{ backgroundColor: item.icing }} />
                {item.name}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section ref={storyRef} id="storytelling" className="relative overflow-hidden bg-offwhite py-24 lg:py-32">
        <div className="premium-story-color absolute inset-0 opacity-10" style={{ backgroundColor: flavor.accent }} />
        <div className="section-shell relative grid gap-12 lg:grid-cols-2">
          <div className="premium-story-visual h-[28rem] lg:sticky lg:top-28 lg:h-[36rem]">
            <PremiumDonutCanvas variant={activeVariant} animated={isPlaying} cameraDistance={storyCameraDistance} showIngredients={false} label={`${flavor.name} — scrolling 3D`} />
          </div>
          <div>
            <Reveal>
              <p className="eyebrow mb-5 text-chocolate-milk">Animation B · scroll storytelling</p>
              <h2 className="display-title text-5xl sm:text-6xl lg:text-7xl">La matière<br /><span className="italic text-caramel">en mouvement.</span></h2>
              <p className="mt-6 max-w-md text-base leading-7 text-chocolate-black/60">Le scroll pilote la traversée de la composition, la rotation et la proximité de la caméra. Remontez pour inverser naturellement le récit.</p>
            </Reveal>
            <div className="mt-16 space-y-20">
              {storySteps.map((step, index) => (
                <Reveal key={step.title} className="border-t border-chocolate-black/15 pt-8">
                  <span className="font-display text-4xl italic text-caramel">0{index + 1}</span>
                  <h3 className="mt-4 font-display text-3xl font-medium">{step.title}</h3>
                  <p className="mt-3 max-w-md text-sm leading-6 text-chocolate-black/60">{step.text}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-chocolate-black py-24 text-cream lg:py-32">
        <div className="section-shell grid items-center gap-10 lg:grid-cols-2">
          <Reveal className="order-2 lg:order-1">
            <p className="eyebrow mb-5 flex items-center gap-3 text-caramel"><Camera className="h-4 w-4" /> Animation F · macro</p>
            <h2 className="display-title text-5xl sm:text-6xl lg:text-7xl">Approcher<br /><span className="italic text-caramel">la gourmandise.</span></h2>
            <p className="mt-6 max-w-md text-base leading-7 text-cream/60">Une caméra plus proche révèle la géométrie des toppings, les microbulles et les coulures. Glissez dans le canvas pour explorer le modèle.</p>
          </Reveal>
          <Reveal className="premium-macro-visual order-1 h-[28rem] lg:order-2 lg:h-[36rem]">
            <PremiumDonutCanvas variant={activeVariant} interactive cameraDistance={4.2} showIngredients={false} label={`${flavor.name} — vue macro manipulable`} />
          </Reveal>
        </div>
      </section>

      <section ref={constellationRef} className="overflow-hidden bg-beige/60 py-24 lg:py-32">
        <div className="section-shell">
          <Reveal className="max-w-3xl">
            <p className="eyebrow mb-5 text-chocolate-milk">Animation E · lévitation multiple</p>
            <h2 className="display-title text-5xl sm:text-6xl lg:text-7xl">Trois trajectoires.<br /><span className="italic text-caramel">Une obsession.</span></h2>
          </Reveal>
          <div className="relative mt-12 h-[26rem] sm:h-[34rem]">
            <div className="premium-float premium-float-a absolute left-[2%] top-[12%] h-64 w-64 sm:h-80 sm:w-80">
              <PremiumDonutCanvas variant="strawberry-dream" animated={isPlaying} showIngredients={false} label="Strawberry Dream flottant" />
            </div>
            <div className="premium-float premium-float-b absolute right-[2%] top-0 h-64 w-64 sm:h-80 sm:w-80">
              <PremiumDonutCanvas variant="blueberry-fantasy" animated={isPlaying} showIngredients={false} label="Blueberry Fantasy flottant" />
            </div>
            <div className="premium-float premium-float-c absolute bottom-0 left-[35%] hidden h-64 w-64 sm:block sm:h-80 sm:w-80">
              <PremiumDonutCanvas variant="salted-caramel" animated={isPlaying} showIngredients={false} label="Salted Caramel flottant" />
            </div>
          </div>
        </div>
      </section>

      <section className="section-shell py-24 lg:py-32">
        <Reveal>
          <div className="grid gap-10 rounded-4xl bg-offwhite p-6 sm:p-10 lg:grid-cols-2 lg:p-14">
            <div className="h-[26rem]">
              <PremiumDonutCanvas variant={activeVariant} cameraDistance={5.4} glazeProgress={glazeProgress} showIngredients={false} label={`${flavor.name} — progression du glaçage`} />
            </div>
            <div className="flex flex-col justify-center">
              <p className="eyebrow mb-5 text-chocolate-milk">Animation G · glaçage</p>
              <h2 className="display-title text-5xl sm:text-6xl">La matière<br /><span className="italic text-caramel">se pose.</span></h2>
              <p className="mt-6 max-w-md text-base leading-7 text-chocolate-black/60">Faites varier la couche de glaçage et les toppings. Cette séquence est une simulation procédurale web, pas une simulation fluide Cycles.</p>
              <label className="mt-8 text-sm font-semibold text-chocolate-black" htmlFor="glaze-progress">
                <span className="flex justify-between gap-4"><span>Progression du glaçage</span><span>{Math.round(glazeProgress * 100)} %</span></span>
                <input id="glaze-progress" type="range" min="0" max="100" value={Math.round(glazeProgress * 100)} onChange={(event) => setGlazeProgress(Number(event.target.value) / 100)} className="mt-4 w-full accent-caramel" />
              </label>
              <button type="button" onClick={() => setGlazeProgress((progress) => (progress === 1 ? 0 : 1))} className={buttonClasses('primary', 'md', 'mt-6 self-start')}>
                {glazeProgress === 1 ? 'Rejouer la dépose' : 'Afficher le glaçage complet'} <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </Reveal>
      </section>

      <section className="bg-caramel py-20 text-chocolate-black lg:py-24">
        <Reveal className="section-shell text-center">
          <p className="eyebrow mb-5 text-chocolate-black/60">Prêt à choisir ?</p>
          <h2 className="display-title mx-auto max-w-4xl text-5xl sm:text-6xl lg:text-8xl">Le monde peut attendre.</h2>
          <Link to="/boutique" className={buttonClasses('primary', 'lg', 'mt-8')}>Commander mes donuts <ArrowRight className="h-4 w-4" /></Link>
        </Reveal>
      </section>
    </>
  );
};
