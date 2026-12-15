// Hero工廠 H07 Collage Stack — designed slide 1 with a fanned stack of trip photos (3D tilt on desktop),
// slides 2+ come from Admin → Hero Slides (Supabase) and keep their own copy and links.
import { useEffect, useRef } from "react";
import { Link } from "@tanstack/react-router";
import gsap from "gsap";
import { HeroStage, type HeroSlide, type Reveal, type TextFx } from "@/components/hero-stage";
import type { HeroDarkSlide } from "@/components/site/HeroDarkSlideshow";
import type { Locale } from "@/i18n/locale";
import moraine from "@/assets/hero-bg-moraine.webp";
import icefield from "@/assets/tour-icefield.webp";
import banff from "@/assets/tour-banff.webp";
import aurora from "@/assets/tour-aurora.webp";

// header (measured) = 138px phone / 192px tablet / 194px desktop (sticky, not over the hero)
const HERO_H =
  "h-[max(440px,min(560px,calc(100svh-258px)))] md:h-[min(70svh,640px)] lg:h-[max(460px,min(80svh,750px,calc(100svh-258px)))]";

export type HeroIntro = { eyebrow: string; h1Line1: string; h1Line2?: string; sub: string; primary: { label: string; to: string }; secondary?: { label: string; to: string } };

const CAPTIONS: Record<Locale, [string, string, string, string]> = {
  en: ["Moraine Lake", "Icefields Parkway", "Banff", "Northern lights"],
  zh: ["夢蓮湖", "冰原大道", "班夫", "北極光"],
  ko: ["모레인 호수", "아이스필드 파크웨이", "밴프", "오로라"],
};

const CARDS = [
  { src: moraine, w: "w-[46%]", pos: "left-[4%] top-[14%]", rot: -7, z: 30 },
  { src: icefield, w: "w-[30%]", pos: "left-[44%] top-[4%]", rot: 5, z: 20 },
  { src: banff, w: "w-[40%]", pos: "left-[30%] top-[46%]", rot: -2, z: 40 },
  { src: aurora, w: "w-[34%]", pos: "left-[64%] top-[38%]", rot: 8, z: 10 },
];

function CollageStack({ locale }: { locale: Locale }) {
  const stage = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const wide = window.matchMedia("(min-width: 1024px) and (hover: hover)").matches;
    const ctx = gsap.context(() => {
      if (!still) gsap.from(cards.current, { y: 60, autoAlpha: 0, duration: 1.1, ease: "expo.out", stagger: 0.08, delay: 0.2 });
    }, el);
    if (still || !wide) return () => ctx.revert();
    const host = el.closest("section") ?? el;
    const rx = gsap.quickTo(el, "rotationX", { duration: 0.8, ease: "power3" });
    const ry = gsap.quickTo(el, "rotationY", { duration: 0.8, ease: "power3" });
    const shifts = cards.current.map((c) => (c ? gsap.quickTo(c, "x", { duration: 0.9, ease: "power3" }) : null));
    const move = (e: Event) => {
      const p = e as PointerEvent;
      const r = host.getBoundingClientRect();
      const nx = (p.clientX - r.left) / r.width - 0.5;
      const ny = (p.clientY - r.top) / r.height - 0.5;
      ry(nx * 16);
      rx(ny * -12);
      shifts.forEach((s, i) => s?.(nx * (8 + i * 6)));
    };
    const leave = () => { rx(0); ry(0); shifts.forEach((s) => s?.(0)); };
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerleave", leave);
    return () => {
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
      ctx.revert();
    };
  }, []);

  const caps = CAPTIONS[locale];
  return (
    <div className="relative h-full w-full [perspective:1200px]">
      <div ref={stage} className="relative h-full w-full [transform-style:preserve-3d]">
        {CARDS.map((c, i) => (
          <div
            key={c.src}
            ref={(n) => { cards.current[i] = n; }}
            className={`absolute ${c.w} ${c.pos} bg-cream p-2 pb-8 shadow-[0_24px_50px_-18px_rgba(0,0,0,.65)] md:p-2.5 md:pb-10`}
            style={{ rotate: `${c.rot}deg`, zIndex: c.z, transform: `translateZ(${c.z}px)` }}
          >
            <span aria-hidden className="absolute -top-3 left-1/2 h-6 w-16 -translate-x-1/2 rotate-[-4deg] bg-[var(--tape)]" />
            <img src={c.src} alt={caps[i]} loading="eager" className="aspect-[4/3] w-full object-cover" />
            <span className="absolute bottom-1.5 left-3 font-marker text-[12px] text-ink/80 md:bottom-2.5 md:text-[15px]">{caps[i]}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Buttons({ primary, secondary }: { primary: { label: string; to: string }; secondary?: { label: string; to: string } }) {
  return (
    <div data-hero-in className="mt-4 flex flex-wrap gap-3 md:mt-7">
      <Link
        to={primary.to as never}
        className="rounded-full bg-cream px-7 py-3.5 text-[14px] tracking-wide text-ink shadow-[0_10px_30px_-10px_rgba(0,0,0,0.4)] transition hover:bg-cream/90"
      >
        {primary.label} →
      </Link>
      {secondary && (
        <Link
          to={secondary.to as never}
          className="rounded-full border border-cream/70 px-7 py-3.5 text-[14px] tracking-wide text-cream backdrop-blur-sm transition hover:bg-cream/15"
        >
          {secondary.label}
        </Link>
      )}
    </div>
  );
}

function Opening({ intro, locale }: { intro: HeroIntro; locale: Locale }) {
  return (
    <div className="mx-auto grid h-full max-w-[1240px] grid-rows-[auto_1fr] items-center gap-3 px-5 pb-[68px] pt-5 md:grid-cols-[1fr_1fr] md:grid-rows-1 md:gap-8 md:px-10 md:pb-16 md:pt-6">
      {/* compact static stack on mobile, full 3D stack from md up */}
      <div className="relative order-1 flex h-[92px] items-center justify-center gap-3 md:hidden" aria-hidden>
        {CARDS.slice(0, 3).map((c) => (
          <div key={c.src} className="w-[24%] bg-cream p-1.5 pb-4 shadow-[0_14px_30px_-12px_rgba(0,0,0,.6)]" style={{ rotate: `${c.rot}deg` }}>
            <img src={c.src} alt="" className="aspect-[4/3] w-full object-cover" />
          </div>
        ))}
      </div>
      <div className="relative order-2 hidden h-[78%] md:block">
        <CollageStack locale={locale} />
      </div>
      <div className="order-2 self-end text-cream md:order-1 md:self-center">
        <p data-hero-in className="font-marker text-[13px] uppercase tracking-[0.3em] text-cream/90">{intro.eyebrow}</p>
        <h1 data-hero-title className="mt-2 font-serif md:mt-4 text-[30px] font-semibold leading-[1.1] text-cream md:text-[48px] lg:text-[clamp(44px,7svh,58px)]">
          <span className="block">{intro.h1Line1}</span>
          {intro.h1Line2 && <span className="block">{intro.h1Line2}</span>}
        </h1>
        <p data-hero-in className="mt-3 max-w-xl text-[15.5px] leading-[1.9] text-cream/90 max-sm:line-clamp-2 md:mt-5">{intro.sub}</p>
        <Buttons primary={intro.primary} secondary={intro.secondary} />
      </div>
    </div>
  );
}

function PhotoCopy({ s }: { s: HeroDarkSlide }) {
  return (
    <div className="mx-auto flex h-full max-w-[1240px] items-end px-5 pb-16 md:items-center md:px-10 md:pb-12 md:pt-6">
      <div className="max-w-2xl text-cream [text-shadow:0_2px_22px_rgba(0,0,0,0.6)]">
        <p data-hero-in className="font-marker text-[13px] uppercase tracking-[0.3em] text-cream">{s.eyebrow}</p>
        <h2 data-hero-title className="mt-4 font-serif text-[30px] font-semibold leading-[1.08] text-cream md:text-[clamp(38px,6.5svh,52px)]">
          <span className="block">{s.h1Line1}</span>
          {s.h1Line2 && <span className="block">{s.h1Line2}</span>}
        </h2>
        <p data-hero-in className="mt-5 max-w-xl text-[15.5px] leading-[1.9] text-cream/95 max-sm:line-clamp-3">{s.sub}</p>
        <Buttons primary={s.primary} secondary={s.secondary} />
      </div>
    </div>
  );
}

// Assigned by position so neighbouring slides never share a reveal or a text entrance,
// however many slides are published in Admin.
const REVEALS: Reveal[] = ["shutters", "circle", "diagonal", "slices", "zoom"];
const TEXT_FX: TextFx[] = ["blur", "lines", "words"];

export function HeroCollage({ intro, slides, locale }: { intro: HeroIntro; slides: HeroDarkSlide[]; locale: Locale }) {
  const stage: HeroSlide[] = [
    { kind: "designed", canvas: "none", reveal: "fade", textFx: "chars", content: <Opening intro={intro} locale={locale} /> },
    ...slides.slice(0, 4).map((s, i): HeroSlide => ({
      kind: "photo",
      src: s.image,
      alt: s.h1Line1,
      reveal: REVEALS[i % REVEALS.length]!,
      textFx: TEXT_FX[i % TEXT_FX.length]!,
      content: <PhotoCopy s={s} />,
    })),
  ];
  return (
    <HeroStage
      slides={stage}
      className={`bg-ink ${HERO_H}`}
      overlay="linear-gradient(90deg, rgba(28,26,22,.72) 0%, rgba(28,26,22,.35) 55%, rgba(28,26,22,.12) 100%), linear-gradient(180deg, rgba(28,26,22,0) 55%, rgba(28,26,22,.55) 100%)"
      designedBg="radial-gradient(1.5px 1.5px at 12% 22%, rgba(250,248,243,.9) 50%, transparent 51%), radial-gradient(1px 1px at 34% 70%, rgba(250,248,243,.7) 50%, transparent 51%), radial-gradient(1.5px 1.5px at 58% 14%, rgba(250,248,243,.8) 50%, transparent 51%), radial-gradient(1px 1px at 82% 62%, rgba(250,248,243,.6) 50%, transparent 51%), radial-gradient(1px 1px at 92% 18%, rgba(250,248,243,.7) 50%, transparent 51%), radial-gradient(1px 1px at 22% 88%, rgba(250,248,243,.5) 50%, transparent 51%), linear-gradient(160deg, #2b3a35 0%, #1f2a27 45%, #2a2633 100%)"
      accent="#c9c0dc"
    />
  );
}
