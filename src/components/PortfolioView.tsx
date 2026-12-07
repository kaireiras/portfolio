'use client';

import { useEffect, useRef, useState } from 'react';
import type { PortfolioData } from '../lib/types';

function MonogramSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <circle cx="100" cy="100" r="82" stroke="currentColor" strokeWidth="22" />
      <path
        d="M78 52H102V74C108 60 120 51 136 51H142V76H133C113 76 102 88 102 110V152H78V52Z"
        fill="currentColor"
      />
    </svg>
  );
}

const DESKTOP_VIEWPORT_WIDTH = 1280;

export default function PortfolioView({ data }: { data: PortfolioData }) {
  const visibleHeaderLinks = (data.headerLinks ?? []).filter((link) => link.visible !== false);
  const visibleWork = data.work.filter((w) => w.visible !== false);
  const projects = data.projects;

  const [activeIndex, setActiveIndex] = useState(0);
  const [contactInput, setContactInput] = useState('');
  const [feedback, setFeedback] = useState<{ text: string; tone: 'success' | 'muted' } | null>(null);
  const [iframeScale, setIframeScale] = useState({ scale: 0.26, height: 1024 });
  const previewBoxRef = useRef<HTMLDivElement>(null);

  const selectedProject = projects[activeIndex] ?? {
    title: 'No Project',
    date: '-',
    briefing: 'Belum ada project yang ditambahkan.',
    previewType: 'placeholder' as const,
    mediaUrl: '',
    websiteUrl: '#projects',
  };

  useEffect(() => {
    const box = previewBoxRef.current;
    if (!box) return;

    const updateScale = () => {
      if (!box.clientWidth || !box.clientHeight) return;
      const scale = box.clientWidth / DESKTOP_VIEWPORT_WIDTH;
      setIframeScale({
        scale,
        height: Math.ceil(box.clientHeight / scale),
      });
    };

    updateScale();
    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(updateScale);
      observer.observe(box);
      return () => observer.disconnect();
    }
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, [activeIndex, selectedProject.previewType]);

  function showFeedback(text: string, tone: 'success' | 'muted' = 'success', duration = 3500) {
    setFeedback({ text, tone });
    setTimeout(() => {
      setFeedback((prev) => (prev?.text === text ? null : prev));
    }, duration);
  }

  function handleContactSubmit(e: React.FormEvent) {
    e.preventDefault();
    const val = contactInput.trim();
    if (!val) {
      showFeedback('type a message or email first!', 'muted', 2500);
      return;
    }

    showFeedback('sent! opening mail client...', 'success', 4000);
    const mailtoUrl = `mailto:${data.profile.email}?subject=${encodeURIComponent(
      'Portfolio Inquiry',
    )}&body=${encodeURIComponent(val)}`;
    setContactInput('');
    setTimeout(() => {
      window.location.href = mailtoUrl;
    }, 350);
  }

  async function handleCopyEmail() {
    try {
      await navigator.clipboard.writeText(data.profile.email);
      showFeedback('email copied to clipboard!', 'success', 3000);
    } catch {
      window.location.href = `mailto:${data.profile.email}`;
    }
  }

  return (
    <>
      {/* 0. HEADER NAVIGATION */}
      {visibleHeaderLinks.length > 0 && (
        <header className="w-full px-6 sm:px-10 pt-6 sm:pt-8">
          <nav aria-label="Header navigation" className="flex flex-wrap items-center gap-6 sm:gap-8">
            {visibleHeaderLinks.map((link, idx) => {
              const isExternal = /^https?:\/\//i.test(link.url);
              return (
                <a
                  key={`${link.label}-${idx}`}
                  href={link.url || '#'}
                  target={isExternal ? '_blank' : undefined}
                  rel={isExternal ? 'noopener noreferrer' : undefined}
                  className="text-[12px] sm:text-[13px] font-normal text-[#111111] hover:text-black hover:underline underline-offset-4 transition-colors"
                >
                  {link.label}
                </a>
              );
            })}
          </nav>
        </header>
      )}

      <main className="max-w-[820px] mx-auto px-6 sm:px-10 pt-10 sm:pt-14 pb-20 relative overflow-x-hidden">

      {/* 1. HERO & WORK SECTION */}
      <section className="relative mb-24 sm:mb-28">
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute -top-6 left-4 sm:left-8 w-[260px] h-[260px] sm:w-[320px] sm:h-[320px] text-[#E6E6E6] z-0"
        >
          <MonogramSvg className="w-full h-full" />
        </div>

        <div className="relative z-10">
          <h1 className="text-[36px] sm:text-[44px] font-normal tracking-[-0.03em] leading-[1.1] text-black">
            {data.profile.heroTitle}
          </h1>
          <p className="text-[12px] sm:text-[13px] text-[#333333] mt-1 tracking-[-0.01em]">
            {data.profile.heroSubtitle}
          </p>

          <div className="mt-12 sm:mt-14">
            <h2 className="text-[13px] sm:text-[14px] font-normal text-black mb-7">work</h2>
            <ul className="space-y-4 text-[13px] sm:text-[14px] text-[#111111]">
              {visibleWork.length > 0 ? (
                visibleWork.map((w, idx) => (
                  <li key={`${w.role}-${idx}`} className="flex items-baseline justify-between gap-4">
                    <span>{w.role}</span>
                    <span className="tabular-nums text-right shrink-0">{w.period}</span>
                  </li>
                ))
              ) : (
                <li className="text-neutral-400">No work experience published yet.</li>
              )}
            </ul>
          </div>
        </div>
      </section>

      {/* 2. PROJECTS SECTION */}
      <section id="projects" className="relative z-10 mb-28 sm:mb-32">
        <div className="mb-7">
          <h2 className="text-[32px] sm:text-[38px] font-normal tracking-[-0.03em] leading-[1.1] text-black">
            projects
          </h2>
          <p className="text-[11px] sm:text-[12px] text-[#333333] mt-1">projects that I&apos;ve made</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[175px_210px_1fr] gap-y-8 md:gap-x-6 items-start">
          {/* Left Column: Project Tabs */}
          <nav
            aria-label="Project list"
            className="flex flex-row md:flex-col flex-wrap gap-x-5 gap-y-3.5 text-[11.5px] leading-[1.35]"
          >
            {projects.map((proj, index) => (
              <button
                key={`${proj.title}-${index}`}
                type="button"
                onClick={() => setActiveIndex(index)}
                className={`project-tab text-left cursor-pointer focus:outline-none ${
                  index === activeIndex ? 'font-bold text-black' : 'font-normal text-[#444444]'
                }`}
              >
                {proj.title}
              </button>
            ))}
          </nav>

          {/* Middle Column: Date & Briefing */}
          <div className="fade-content text-[11px] leading-[1.45] text-[#111111]">
            <div className="mb-3">
              <h3 className="font-bold text-black">date</h3>
              <p className="tabular-nums text-[#222222]">{selectedProject.date}</p>
            </div>
            <div>
              <h3 className="font-bold text-black">briefing</h3>
              <p className="text-[#222222] text-left">{selectedProject.briefing}</p>
            </div>
          </div>

          {/* Right Column: Preview Box & Link */}
          <div className="w-full min-w-0">
            <div
              ref={previewBoxRef}
              className="fade-content w-full h-[230px] sm:h-[260px] bg-[#D4D4D4] flex items-center justify-center overflow-hidden relative group"
            >
              {selectedProject.previewType === 'iframe' && selectedProject.mediaUrl ? (
                <div className="w-full h-full overflow-hidden relative bg-[#D4D4D4]">
                  <iframe
                    src={selectedProject.mediaUrl}
                    title={selectedProject.title}
                    loading="lazy"
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      width: `${DESKTOP_VIEWPORT_WIDTH}px`,
                      height: `${iframeScale.height}px`,
                      border: 0,
                      transform: `scale(${iframeScale.scale})`,
                      transformOrigin: '0 0',
                      background: '#fff',
                    }}
                  />
                </div>
              ) : selectedProject.previewType === 'image' && selectedProject.mediaUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={selectedProject.mediaUrl}
                  alt={selectedProject.title}
                  className="w-full h-full object-contain object-center"
                />
              ) : (
                <span className="text-[11px] font-mono text-[#777777] opacity-0 group-hover:opacity-100 transition-opacity duration-200 px-4 text-center">
                  {selectedProject.title} — Preview
                </span>
              )}
            </div>

            <div className="mt-2.5 text-right">
              <a
                href={selectedProject.websiteUrl || selectedProject.mediaUrl || '#projects'}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block text-[11px] font-bold text-black hover:underline underline-offset-4 transition-all"
              >
                click to go to the website
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 3. TECH STACK SECTION */}
      <section className="relative z-10 mb-28 sm:mb-36">
        <h2 className="text-[32px] sm:text-[38px] font-normal tracking-[-0.03em] leading-[1.1] text-black mb-8">
          tech stack
        </h2>

        <div className="space-y-4 text-[10.5px] sm:text-[11.5px] text-[#222222]">
          {data.techStack.map((tech, idx) => (
            <div key={`${tech.category}-${idx}`} className="flex items-baseline justify-between">
              <span className="shrink-0 font-normal text-[#333333]">{tech.category}</span>
              <span className="tech-leader opacity-0 sm:opacity-35" aria-hidden="true" />
              <span className="shrink-0 text-right font-normal text-[#111111]">{tech.items}</span>
            </div>
          ))}
        </div>
      </section>

      {/* 4. FOOTER CONTACT CARD & WATERMARK */}
      <footer className="relative z-10">
        <div className="border border-[#EAEAEA] p-5 sm:p-8 bg-white relative overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-[310px_1fr] gap-8 items-center">
            {/* Dark Contact Box */}
            <div className="bg-[#050505] text-white px-6 py-7 flex flex-col items-center justify-between min-h-[235px] relative z-10">
              <div className="relative mt-1 mb-3">
                <div className="w-12 h-12 rounded-full overflow-hidden border border-white/20 bg-[#2A2A2A] flex items-center justify-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={data.profile.avatarUrl}
                    alt="Avatar"
                    className="w-full h-full object-cover"
                  />
                </div>
                <span
                  className="absolute -bottom-1 -left-2.5 text-[22px] leading-none select-none transform -rotate-12"
                  aria-hidden="true"
                >
                  👋
                </span>
              </div>

              <div className="w-full my-auto">
                <label
                  htmlFor="quick-contact-input"
                  className="block font-mono text-[10.5px] leading-[1.35] text-neutral-200 mb-1.5"
                >
                  contact rakai
                  <br />
                  here!
                </label>

                <form onSubmit={handleContactSubmit} className="w-full relative">
                  <input
                    id="quick-contact-input"
                    type="text"
                    value={contactInput}
                    onChange={(e) => setContactInput(e.target.value)}
                    aria-label="Write a quick message or your email to Rakai"
                    autoComplete="off"
                    className="w-full h-[30px] bg-white text-black font-mono text-[11px] px-2.5 focus:outline-none focus:ring-2 focus:ring-neutral-400 transition-shadow"
                  />
                </form>

                <p
                  className={`font-mono text-[9.5px] mt-1.5 min-h-[14px] text-center transition-opacity duration-200 ${
                    feedback ? 'opacity-100' : 'opacity-0'
                  } ${feedback?.tone === 'muted' ? 'text-neutral-300' : 'text-emerald-400'}`}
                >
                  {feedback?.text ?? 'message noted — feel free to email directly too!'}
                </p>
              </div>

              <div className="mt-2 text-center">
                <p className="font-mono text-[9.5px] text-neutral-400 leading-[1.4]">
                  or contact:
                  <br />
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    title="Click to copy email or open mail client"
                    className="text-neutral-200 hover:text-white underline decoration-neutral-600 hover:decoration-white underline-offset-2 transition-colors cursor-pointer"
                  >
                    {data.profile.email}
                  </button>
                </p>
              </div>
            </div>

            {/* Staggered Monospace Watermark */}
            <div
              aria-hidden="true"
              className="relative select-none flex flex-col justify-center py-4 md:py-2 min-h-[200px]"
            >
              <div className="pointer-events-none absolute left-10 sm:left-14 top-1/2 -translate-y-1/2 w-[150px] h-[150px] sm:w-[175px] sm:h-[175px] text-[#E6E6E6] opacity-85 z-0">
                <MonogramSvg className="w-full h-full" />
              </div>

              <div className="relative z-10 font-mono font-normal text-[#E5E5E5] text-[44px] sm:text-[56px] leading-[1.08] tracking-[-0.03em]">
                <div className="pl-0">{data.profile.watermark1}</div>
                <div className="pl-1 sm:pl-2">{data.profile.watermark2}</div>
                <div className="pl-10 sm:pl-16">{data.profile.watermark3}</div>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </main>
    </>
  );
}
