'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import {
  FACILITY_ABOUT_PARAGRAPHS,
  FACILITY_STATUS,
} from '../lib/blogs-data';
import type { BlogPost } from '../lib/types';
import MonogramSvg from './MonogramSvg';

type SectionKey = 'about' | 'research' | 'blogs';

export default function BlogsView({
  initialVisitors,
  posts,
}: {
  initialVisitors: number;
  posts: BlogPost[];
}) {
  const visiblePosts = posts.filter((p) => p.visible !== false);
  const blogPosts = visiblePosts.filter((p) => (p.category ?? 'blogs') === 'blogs');
  const researchPosts = visiblePosts.filter((p) => p.category === 'research');
  const [activeSection, setActiveSection] = useState<SectionKey>('about');
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [visitorCount, setVisitorCount] = useState<number>(initialVisitors);
  const hasRecordedVisitRef = useRef(false);

  useEffect(() => {
    if (hasRecordedVisitRef.current) return;
    hasRecordedVisitRef.current = true;

    fetch('/api/blogs/visit', { method: 'POST' })
      .then((res) => (res.ok ? res.json() : null))
      .then((payload: { count?: number } | null) => {
        if (payload && typeof payload.count === 'number') {
          setVisitorCount(payload.count);
        }
      })
      .catch(() => {
        // Keep initial server count if request fails
      });
  }, []);

  const selectedPost = selectedSlug ? visiblePosts.find((p) => p.slug === selectedSlug) ?? null : null;

  function openPost(slug: string, section?: SectionKey) {
    const target = visiblePosts.find((p) => p.slug === slug);
    setActiveSection(section ?? (target?.category === 'research' ? 'research' : 'blogs'));
    setSelectedSlug(slug);
  }

  return (
    <div className="min-h-screen bg-white text-black">
      <div className="max-w-[1100px] mx-auto min-h-screen flex flex-col">
        {/* TOP HEADER BAR */}
        <header className="w-full border-b border-[#222222] px-6 sm:px-10 py-4 sm:py-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4 sm:gap-5">
            <Link
              href="/"
              title="Back to Portfolio"
              className="shrink-0 text-[#E6E6E6] hover:text-[#D4D4D4] transition-colors"
            >
              <MonogramSvg className="w-12 h-12 sm:w-16 sm:h-16" />
            </Link>
            <h1 className="text-[22px] sm:text-[32px] font-bold tracking-[-0.03em] leading-none text-black">
              Rakai Research Facility
            </h1>
          </div>

          <nav aria-label="Facility navigation" className="flex items-center gap-7 sm:gap-12 text-[12px] sm:text-[13px]">
            {(
              [
                { key: 'about', label: 'about' },
                { key: 'research', label: 'research' },
                { key: 'blogs', label: 'Blogs' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  setActiveSection(tab.key);
                  setSelectedSlug(null);
                }}
                className={`cursor-pointer transition-colors underline-offset-4 ${
                  activeSection === tab.key
                    ? 'font-bold text-black underline'
                    : 'font-normal text-[#222222] hover:text-black hover:underline'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* MAIN 2-COLUMN BODY */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-[1fr_320px]">
        {/* LEFT COLUMN: ABOUT / RESEARCH / BLOGS */}
        <main className="px-6 sm:px-10 py-8 sm:py-10 lg:border-r lg:border-[#222222]">
          {activeSection === 'about' && (
            <section>
              <h2 className="text-[20px] sm:text-[22px] font-bold tracking-[-0.02em] text-black mb-6">
                About
              </h2>
              <div className="space-y-5 text-[12.5px] sm:text-[13px] leading-[1.65] text-[#111111]">
                {FACILITY_ABOUT_PARAGRAPHS.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>
            </section>
          )}

          {activeSection === 'research' && !selectedPost && (
            <section>
              <h2 className="text-[20px] sm:text-[22px] font-bold tracking-[-0.02em] text-black mb-6">
                Research
              </h2>
              <div className="space-y-6">
                {researchPosts.length === 0 ? (
                  <p className="text-[12.5px] text-neutral-500">Belum ada catatan research yang dipublikasikan.</p>
                ) : (
                  researchPosts.map((note) => (
                    <article key={note.slug} className="border-b border-neutral-200 pb-5 last:border-b-0">
                      <div className="flex items-center justify-between gap-3 mb-1.5">
                        <span className="font-mono text-[11px] text-neutral-500 tabular-nums">
                          {note.date} · {note.readTime}
                        </span>
                        <span className="font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 bg-neutral-100 text-neutral-700">
                          {note.tag}
                        </span>
                      </div>
                      <h3 className="text-[15px] font-semibold text-black mb-1.5">
                        <button
                          type="button"
                          onClick={() => openPost(note.slug, 'research')}
                          className="text-left hover:underline underline-offset-4 cursor-pointer"
                        >
                          {note.title}
                        </button>
                      </h3>
                      <p className="text-[12.5px] leading-[1.6] text-[#222222] mb-2">{note.summary}</p>
                      <button
                        type="button"
                        onClick={() => openPost(note.slug, 'research')}
                        className="font-mono text-[11px] font-medium text-black hover:underline underline-offset-4 cursor-pointer"
                      >
                        read research note →
                      </button>
                    </article>
                  ))
                )}
              </div>
            </section>
          )}

          {activeSection === 'blogs' && !selectedPost && (
            <section>
              <h2 className="text-[20px] sm:text-[22px] font-bold tracking-[-0.02em] text-black mb-6">
                Blogs
              </h2>
              <div className="space-y-6">
                {blogPosts.length === 0 ? (
                  <p className="text-[12.5px] text-neutral-500">Belum ada artikel yang dipublikasikan.</p>
                ) : (
                  blogPosts.map((post) => (
                    <article key={post.slug} className="border-b border-neutral-200 pb-5 last:border-b-0">
                      <div className="flex items-center gap-3 font-mono text-[11px] text-neutral-500 mb-1.5">
                        <span className="tabular-nums">{post.date}</span>
                        <span>·</span>
                        <span>{post.readTime}</span>
                        <span>·</span>
                        <span>#{post.tag}</span>
                      </div>
                      <h3 className="text-[16px] font-semibold text-black mb-1.5">
                        <button
                          type="button"
                          onClick={() => openPost(post.slug, 'blogs')}
                          className="text-left hover:underline underline-offset-4 cursor-pointer"
                        >
                          {post.title}
                        </button>
                      </h3>
                      <p className="text-[12.5px] leading-[1.6] text-[#222222] mb-2">{post.summary}</p>
                      <button
                        type="button"
                        onClick={() => openPost(post.slug, 'blogs')}
                        className="font-mono text-[11px] font-medium text-black hover:underline underline-offset-4 cursor-pointer"
                      >
                        read entry →
                      </button>
                    </article>
                  ))
                )}
              </div>
            </section>
          )}

          {(activeSection === 'blogs' || activeSection === 'research') && selectedPost && (
            <article>
              <button
                type="button"
                onClick={() => setSelectedSlug(null)}
                className="font-mono text-[11px] text-neutral-600 hover:text-black hover:underline underline-offset-4 mb-5 inline-block cursor-pointer"
              >
                {activeSection === 'research' ? '← back to all research' : '← back to all blogs'}
              </button>
              <div className="flex items-center gap-3 font-mono text-[11px] text-neutral-500 mb-2">
                <span className="tabular-nums">{selectedPost.date}</span>
                <span>·</span>
                <span>{selectedPost.readTime}</span>
                <span>·</span>
                <span>#{selectedPost.tag}</span>
              </div>
              <h2 className="text-[22px] sm:text-[26px] font-bold tracking-[-0.02em] leading-[1.2] text-black mb-5">
                {selectedPost.title}
              </h2>
              <div className="space-y-4 text-[13px] leading-[1.7] text-[#111111]">
                {selectedPost.content.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>
            </article>
          )}
        </main>

        {/* RIGHT COLUMN: 3 GRAY BOXES */}
        <aside className="px-6 sm:px-8 py-8 sm:py-10 flex flex-col gap-7">
          {/* BOX 1: RECENT BLOGS */}
          <div className="bg-[#D9D9D9] p-5 sm:p-6">
            <h3 className="font-mono text-[11px] uppercase tracking-wider text-[#333333] mb-3.5">
              recent blogs
            </h3>
            <ul className="space-y-3">
              {blogPosts.length === 0 ? (
                <li className="text-[11.5px] text-[#555555]">Belum ada artikel.</li>
              ) : (
                blogPosts.slice(0, 3).map((post) => (
                  <li key={post.slug}>
                    <button
                      type="button"
                      onClick={() => openPost(post.slug, 'blogs')}
                      className="w-full text-left group cursor-pointer"
                    >
                      <p className="text-[12.5px] font-medium text-black group-hover:underline underline-offset-2 leading-[1.35]">
                        {post.title}
                      </p>
                      <p className="font-mono text-[10.5px] text-[#444444] mt-0.5 tabular-nums">
                        {post.date} · {post.readTime}
                      </p>
                    </button>
                  </li>
                ))
              )}
            </ul>
          </div>

          {/* BOX 2: VISITORS */}
          <div className="bg-[#D9D9D9] p-5 sm:p-6">
            <h3 className="font-mono text-[11px] uppercase tracking-wider text-[#333333] mb-3">
              visitors
            </h3>
            <div className="flex items-baseline justify-between gap-4">
              <p className="font-mono text-[32px] sm:text-[38px] font-normal tracking-tight text-black tabular-nums leading-none">
                {visitorCount.toLocaleString('en-US')}
              </p>
              <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] text-[#222222]">
                <span className="w-2 h-2 rounded-full bg-emerald-600 inline-block" aria-hidden="true" />
                live counter
              </span>
            </div>
            <p className="text-[11.5px] text-[#333333] mt-2.5">
              total recorded visits to Rakai Research Facility
            </p>
          </div>

          {/* BOX 3: FACILITY STATUS (THEMATIC) */}
          <div className="bg-[#D9D9D9] p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2 mb-3.5">
              <h3 className="font-mono text-[11px] uppercase tracking-wider text-[#333333]">
                facility status
              </h3>
              <span className="font-mono text-[10px] text-[#222222]">{FACILITY_STATUS.code}</span>
            </div>

            <dl className="space-y-2 text-[11.5px] font-mono mb-4">
              <div className="flex items-baseline justify-between gap-2">
                <dt className="text-[#444444]">state</dt>
                <dd className="text-black font-medium">{FACILITY_STATUS.status}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <dt className="text-[#444444]">focus</dt>
                <dd className="text-black text-right">{FACILITY_STATUS.focus}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <dt className="text-[#444444]">base</dt>
                <dd className="text-black text-right">{FACILITY_STATUS.location}</dd>
              </div>
            </dl>

            <div className="flex flex-wrap gap-1.5 mb-4">
              {FACILITY_STATUS.topics.map((topic) => (
                <span
                  key={topic}
                  className="px-2 py-0.5 bg-white/70 text-[#111111] font-mono text-[10px]"
                >
                  #{topic}
                </span>
              ))}
            </div>

            <div className="pt-3 border-t border-black/10">
              <Link
                href="/"
                className="font-mono text-[11px] text-black hover:underline underline-offset-4"
              >
                ← back to main portfolio
              </Link>
            </div>
          </div>
        </aside>
      </div>
      </div>
    </div>
  );
}
