import { useLayoutEffect, useRef } from 'react';
import { ArrowDown, ArrowRight, Heart, Leaf, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { gsap } from '../animations/gsap';
import { LazyDonutCanvas as DonutCanvas } from '../components/products/LazyDonutCanvas';
import { ProductCard } from '../components/products/ProductCard';
import { Reveal } from '../components/ui/Reveal';
import { SplitText } from '../components/ui/SplitText';
import { buttonClasses } from '../components/ui/Button';
import { bestSellers } from '../data/products';
import { collections } from '../data/site';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const promises = [
  { icon: Sparkles, title: 'Chocolat généreux', text: 'Des glaçages épais, brillants et franchement gourmands.' },
  { icon: Heart, title: 'Préparés avec amour', text: 'Une attention artistique à chaque étape, même en démo.' },
  { icon: Leaf, title: 'Ingrédients sélectionnés', text: 'Des données fictives clairement identifiées, aucune surprise.' },
  { icon: Sparkles, title: 'Une expérience gourmande', text: 'Un site pensé comme un objet de désir, pas comme un template.' },
];

export const HomePage = () => {
  const heroRef = useRef<HTMLElement>(null);
  useDocumentTitle('RONDE NOIRE — Une bouchée. Et le monde s’arrête.');

  useLayoutEffect(() => {
    const hero = heroRef.current;
    if (!hero || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const context = gsap.context(() => {
      gsap.to('.hero-donut', {
        yPercent: -14,
        scale: 1.08,
        ease: 'none',
        scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 1 },
      });
      gsap.utils.toArray<HTMLElement>('.hero-float').forEach((element, index) => {
        gsap.to(element, {
          y: index % 2 === 0 ? -70 : 70,
          ease: 'none',
          scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 1.2 },
        });
      });
    }, heroRef);
    return () => context.revert();
  }, []);

  return (
    <>
      <section ref={heroRef} className="relative overflow-hidden bg-chocolate-black text-cream">
        <div className="pointer-events-none absolute -left-32 top-24 h-96 w-96 rounded-full bg-chocolate-milk/30 blur-3xl" />
        <div className="pointer-events-none absolute -right-20 bottom-0 h-[32rem] w-[32rem] rounded-full bg-caramel/10 blur-3xl" />
        <div className="section-shell relative grid min-h-[82vh] items-center gap-8 py-10 lg:grid-cols-12 lg:py-20">
          <div className="contents lg:relative lg:z-10 lg:col-span-7 lg:block">
            <p className="eyebrow order-1 mb-7 flex items-center gap-3 text-caramel">
              <span className="h-px w-10 bg-caramel" /> Maison fictive de donuts au chocolat
            </p>
            <h1 className="display-title order-2 text-[clamp(3.4rem,9vw,8.5rem)]">
              <SplitText text="Une bouchée." />
              <span className="block italic text-caramel"><SplitText text="Et le monde" delay={0.18} /></span>
              <span className="block"><SplitText text="s’arrête." delay={0.34} /></span>
            </h1>
            <p className="order-4 max-w-lg text-base leading-7 text-cream/65 sm:text-lg lg:mt-8">
              Des donuts au chocolat pensés comme de petits objets de désir. Pâte moelleuse, glaçages généreux et expériences 3D.
            </p>
            <div className="order-5 flex flex-col gap-3 sm:flex-row lg:mt-9">
              <Link to="/boutique" className={buttonClasses('light', 'lg')}>
                Découvrir nos donuts <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/produit/choco-classic" className={buttonClasses('ghost', 'lg', 'border border-cream/30 text-cream hover:bg-cream hover:text-chocolate-black')}>
                Commander maintenant
              </Link>
            </div>
          </div>
          <div className="relative z-0 order-3 mx-auto h-[20rem] w-full max-w-md sm:h-[30rem] lg:order-none lg:col-span-5 lg:h-[38rem]">
            <div className="hero-donut absolute inset-0">
              <DonutCanvas variant="choco-classic" animated label="Donut Choco Classic en rotation 3D" />
            </div>
            <div className="hero-float absolute left-0 top-10 hidden rounded-full border border-cream/20 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-cream/70 sm:block">
              Chocolat 70%
            </div>
            <div className="hero-float absolute bottom-16 right-0 hidden text-right sm:block">
              <p className="font-display text-2xl italic text-caramel">Fait pour fondre</p>
              <p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-cream/45">Édition démo · 3D procédural</p>
            </div>
          </div>
          <a href="#best-sellers" className="absolute bottom-6 left-5 hidden items-center gap-3 text-[10px] font-bold uppercase tracking-[0.22em] text-cream/45 transition hover:text-cream lg:left-12 lg:flex">
            <ArrowDown className="h-4 w-4" /> Défiler pour déguster
          </a>
        </div>
      </section>

      <div className="overflow-hidden bg-caramel py-4 text-chocolate-black" aria-hidden="true">
        <div className="flex w-max animate-marquee whitespace-nowrap font-display text-xl font-semibold italic">
          {[0, 1].map((group) => (
            <div key={group} className="flex">
              {['Chocolat noir', 'Pâte moelleuse', 'Fait avec amour', ' RONDE NOIRE '].map((text) => (
                <span key={`${group}-${text}`} className="mx-6">{text} ·</span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <section id="best-sellers" className="section-shell py-24 lg:py-32">
        <Reveal className="mb-12 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow mb-4 text-chocolate-milk">Les plus demandés</p>
            <h2 className="display-title max-w-3xl text-5xl sm:text-6xl lg:text-7xl">Nos best-sellers.</h2>
          </div>
          <Link to="/boutique" className="inline-flex items-center gap-2 text-sm font-bold underline decoration-caramel decoration-2 underline-offset-8">
            Voir toute la boutique <ArrowRight className="h-4 w-4" />
          </Link>
        </Reveal>
        <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {bestSellers.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      </section>

      <section id="savoir-faire" className="bg-offwhite py-24 lg:py-32">
        <div className="section-shell grid gap-14 lg:grid-cols-12">
          <Reveal className="lg:col-span-5">
            <p className="eyebrow mb-5 text-chocolate-milk">Notre savoir-faire</p>
            <h2 className="display-title text-5xl sm:text-6xl lg:text-7xl">Le chocolat<br /><span className="italic text-caramel">d’abord.</span></h2>
            <p className="mt-7 max-w-md text-base leading-7 text-chocolate-black/60">
              Une direction artistique gourmande, une fabrication fictive mais soignée, et des textures pensées pour le croquant comme pour le fondant.
            </p>
            <div className="mt-10 h-80 overflow-hidden rounded-4xl bg-beige/60 lg:h-96">
              <DonutCanvas variant="double-chocolate" label="Donut Double Chocolate en 3D" />
            </div>
          </Reveal>
          <div className="lg:col-span-6 lg:col-start-7">
            {[
              { number: '01', title: 'La pâte', text: 'Une texture aérienne et moelleuse, imaginée pour retenir le glaçage sans jamais devenir lourde.' },
              { number: '02', title: 'Le glaçage', text: 'Chocolat noir, caramel ou chocolat blanc : des finitions brillantes avec de délicieuses coulures.' },
              { number: '03', title: 'Le croquant', text: 'Éclats de cacao, noisettes torréfiées ou biscuits pour transformer chaque bouchée en contraste.' },
            ].map((step, index) => (
              <Reveal key={step.number} delay={index * 0.08} className="grid gap-4 border-t border-chocolate-black/15 py-8 sm:grid-cols-[80px_1fr]">
                <span className="font-display text-3xl italic text-caramel">{step.number}</span>
                <div>
                  <h3 className="font-display text-3xl font-medium">{step.title}</h3>
                  <p className="mt-3 max-w-lg text-sm leading-6 text-chocolate-black/60">{step.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-beige/55 py-24 lg:py-32">
        <div className="section-shell">
          <Reveal>
            <p className="eyebrow mb-4 text-chocolate-milk">Les collections</p>
            <h2 className="display-title max-w-4xl text-5xl sm:text-6xl">Quatre familles. Une obsession : le chocolat.</h2>
          </Reveal>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {collections.map((collection, index) => (
              <Reveal key={collection.name} delay={index * 0.06}>
                <Link to={`/boutique?categorie=${encodeURIComponent(collection.name)}`} className="group flex h-full min-h-64 flex-col justify-between rounded-4xl border border-chocolate-black/10 bg-cream p-6 transition duration-500 hover:-translate-y-2 hover:bg-chocolate-black hover:text-cream hover:shadow-gourmand">
                  <span className="font-display text-5xl italic text-caramel">0{index + 1}</span>
                  <div>
                    <h3 className="font-display text-3xl font-medium">{collection.name}</h3>
                    <p className="mt-3 text-sm leading-6 opacity-60">{collection.description}</p>
                    <span className="mt-6 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em]">Explorer <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-chocolate-black py-24 text-cream lg:py-32">
        <div className="section-shell">
          <Reveal className="max-w-3xl">
            <p className="eyebrow mb-4 text-caramel">La promesse RONDE NOIRE</p>
            <h2 className="display-title text-5xl sm:text-6xl">Petit format.<br /><span className="italic text-caramel">Grande intensité.</span></h2>
          </Reveal>
          <div className="mt-14 grid gap-px overflow-hidden rounded-4xl bg-cream/15 sm:grid-cols-2 lg:grid-cols-4">
            {promises.map((promise) => (
              <Reveal key={promise.title} className="h-full bg-chocolate-black p-7">
                <promise.icon className="h-6 w-6 text-caramel" aria-hidden="true" />
                <h3 className="mt-8 font-display text-2xl font-medium">{promise.title}</h3>
                <p className="mt-3 text-sm leading-6 text-cream/55">{promise.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section-shell py-24 lg:py-32">
        <Reveal className="relative overflow-hidden rounded-4xl bg-caramel px-6 py-16 text-center sm:px-12 lg:py-24">
          <div className="pointer-events-none absolute -left-16 -top-16 h-64 w-64 rounded-full border-[40px] border-cream/20" />
          <div className="pointer-events-none absolute -bottom-24 -right-16 h-80 w-80 rounded-full border-[50px] border-chocolate-black/10" />
          <p className="eyebrow relative text-chocolate-black/60">Prêt à fondre ?</p>
          <h2 className="display-title relative mx-auto mt-5 max-w-4xl text-5xl sm:text-6xl lg:text-8xl">Le monde peut attendre.</h2>
          <Link to="/boutique" className={buttonClasses('primary', 'lg', 'relative mt-9')}>
            Commander mes donuts <ArrowRight className="h-4 w-4" />
          </Link>
        </Reveal>
      </section>
    </>
  );
};
