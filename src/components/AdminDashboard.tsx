'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import type {
  BlogCategory,
  BlogPost,
  HeaderLinkItem,
  PortfolioData,
  PreviewType,
  ProjectItem,
  TechStackItem,
  WorkItem,
} from '../lib/types';

type TabKey = 'overview' | 'header' | 'work' | 'projects' | 'tech' | 'blogs';

function slugifyTitle(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

function estimateReadTime(text: string): string {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const mins = Math.max(1, Math.ceil(words / 200));
  return `${mins} min read`;
}

function escapeHtml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export default function AdminDashboard({
  initialData,
  adminEmail,
}: {
  initialData: PortfolioData;
  adminEmail: string;
}) {
  const router = useRouter();
  const [data, setData] = useState<PortfolioData>(initialData);
  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [showJson, setShowJson] = useState(false);

  // Toast & Confirm Modal
  const [toast, setToast] = useState<{ message: string; isError: boolean } | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [confirmState, setConfirmState] = useState<{
    title: string;
    description: string;
    onConfirm: () => void;
  } | null>(null);

  // Profile form state
  const [profileForm, setProfileForm] = useState(initialData.profile);

  // Header links form state
  const [headerEditIdx, setHeaderEditIdx] = useState<number>(-1);
  const [headerForm, setHeaderForm] = useState<HeaderLinkItem>({ label: '', url: '', visible: true });

  // Work form state
  const [workEditIdx, setWorkEditIdx] = useState<number>(-1);
  const [workForm, setWorkForm] = useState<WorkItem>({ role: '', period: '', visible: true });

  // Project form state
  const [projEditIdx, setProjEditIdx] = useState<number>(-1);
  const [projForm, setProjForm] = useState<ProjectItem>({
    title: '',
    date: '',
    briefing: '',
    previewType: 'iframe',
    mediaUrl: '',
    websiteUrl: '',
  });
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<{ text: string; isError: boolean } | null>(null);
  const miniPreviewRef = useRef<HTMLDivElement>(null);
  const [miniScale, setMiniScale] = useState({ scale: 0.21, height: 930 });

  // Tech form state
  const [techEditIdx, setTechEditIdx] = useState<number>(-1);
  const [techForm, setTechForm] = useState<TechStackItem>({ category: '', items: '' });

  // Blogs form state
  const [blogEditIdx, setBlogEditIdx] = useState<number>(-1);
  const [blogSlugTouched, setBlogSlugTouched] = useState(false);
  const [blogForm, setBlogForm] = useState<{
    title: string;
    slug: string;
    date: string;
    readTime: string;
    tag: string;
    category: BlogCategory;
    summary: string;
    contentText: string;
    visible: boolean;
  }>({
    title: '',
    slug: '',
    date: new Date().toISOString().slice(0, 10),
    readTime: '',
    tag: 'engineering',
    category: 'blogs',
    summary: '',
    contentText: '',
    visible: true,
  });

  useEffect(() => {
    const el = miniPreviewRef.current;
    if (!el) return;
    const update = () => {
      const w = el.clientWidth || 268;
      const h = el.clientHeight || 195;
      const scale = w / 1280;
      setMiniScale({ scale, height: Math.ceil(h / scale) });
    };
    update();
    if (typeof ResizeObserver !== 'undefined') {
      const obs = new ResizeObserver(update);
      obs.observe(el);
      return () => obs.disconnect();
    }
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [activeTab, projForm.previewType]);

  function showToast(message: string, isError = false) {
    setToast({ message, isError });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 2600);
  }

  async function persistData(nextData: PortfolioData, successMessage: string) {
    try {
      const res = await fetch('/api/admin/portfolio', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(nextData),
      });
      const payload = (await res.json()) as { data?: PortfolioData; message?: string };
      if (!res.ok) {
        showToast(payload.message || 'Gagal menyimpan perubahan.', true);
        return;
      }
      if (payload.data) setData(payload.data);
      showToast(successMessage);
    } catch {
      showToast('Terjadi kesalahan jaringan saat menyimpan.', true);
    }
  }

  async function handleResetData() {
    try {
      const res = await fetch('/api/admin/portfolio/reset', { method: 'POST' });
      const payload = (await res.json()) as { data?: PortfolioData; message?: string };
      if (!res.ok) {
        showToast(payload.message || 'Gagal mereset data.', true);
        return;
      }
      if (payload.data) {
        setData(payload.data);
        setProfileForm(payload.data.profile);
      }
      showToast('Data berhasil di-reset!');
    } catch {
      showToast('Gagal mereset data.', true);
    }
  }

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  }

  function handleExportJSON() {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'rakai-portfolio-data.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('File rakai-portfolio-data.json diunduh!');
  }

  function handleExportHTML() {
    const visibleHeaderLinks = (data.headerLinks ?? []).filter((link) => link.visible !== false);
    const visibleWork = data.work.filter((w) => w.visible !== false);
    const firstProj = data.projects[0] ?? {
      title: 'No Project',
      date: '-',
      briefing: '',
      previewType: 'placeholder' as const,
      mediaUrl: '',
      websiteUrl: '#projects',
    };

    const renderInitialPreview = (proj: ProjectItem) => {
      if (proj.previewType === 'iframe' && proj.mediaUrl) {
        return `<div style="width:100%;height:100%;overflow:hidden;position:relative;background:#D4D4D4;">
          <iframe src="${escapeHtml(proj.mediaUrl)}" title="${escapeHtml(proj.title)}" loading="lazy" class="desktop-preview-iframe" style="position:absolute;top:0;left:0;width:1280px;height:1024px;border:0;transform:scale(0.26);transform-origin:0 0;background:#fff;"></iframe>
        </div>`;
      }
      if (proj.previewType === 'image' && proj.mediaUrl) {
        return `<img src="${escapeHtml(proj.mediaUrl)}" alt="${escapeHtml(proj.title)}" class="w-full h-full object-contain object-center" />`;
      }
      return `<span class="text-[11px] font-mono text-[#777777] opacity-0 group-hover:opacity-100 transition-opacity duration-200 px-4 text-center">${escapeHtml(proj.title)} — Preview</span>`;
    };

    const htmlOutput = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(data.profile.heroTitle)} — Software Engineer</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
  <script src="https://cdn.tailwindcss.com"><\/script>
  <style>.tech-leader{border-bottom:1.5px dotted #D4D4D4;flex-grow:1;margin:0 12px 4px 12px;min-width:24px;}</style>
</head>
<body class="bg-white text-black font-sans antialiased selection:bg-black selection:text-white">
  ${
    visibleHeaderLinks.length > 0
      ? `<header class="w-full px-6 sm:px-10 pt-6 sm:pt-8"><nav class="flex flex-wrap items-center gap-6 sm:gap-8">${visibleHeaderLinks
          .map((l) => {
            const isExternal = /^https?:\/\//i.test(l.url);
            return `<a href="${escapeHtml(l.url || '#')}"${isExternal ? ' target="_blank" rel="noopener noreferrer"' : ''} class="text-[12px] sm:text-[13px] font-normal text-[#111111] hover:text-black hover:underline underline-offset-4 transition-colors">${escapeHtml(l.label)}</a>`;
          })
          .join('')}</nav></header>`
      : ''
  }
  <main class="max-w-[820px] mx-auto px-6 sm:px-10 pt-10 sm:pt-14 pb-24 relative overflow-x-hidden">
    <section class="relative mb-24 sm:mb-28">
      <div class="relative z-10">
        <h1 class="text-[36px] sm:text-[44px] font-normal tracking-[-0.03em] leading-[1.1] text-black">${escapeHtml(data.profile.heroTitle)}</h1>
        <p class="text-[12px] sm:text-[13px] text-[#333333] mt-1">${escapeHtml(data.profile.heroSubtitle)}</p>
        <div class="mt-12 sm:mt-14">
          <h2 class="text-[13px] sm:text-[14px] font-normal text-black mb-7">work</h2>
          <ul class="space-y-4 text-[13px] sm:text-[14px] text-[#111111]">
            ${visibleWork.map((w) => `<li class="flex items-baseline justify-between gap-4"><span>${escapeHtml(w.role)}</span><span class="tabular-nums text-right shrink-0">${escapeHtml(w.period)}</span></li>`).join('')}
          </ul>
        </div>
      </div>
    </section>
    <section id="projects" class="relative z-10 mb-28 sm:mb-32">
      <div class="mb-7"><h2 class="text-[32px] sm:text-[38px] font-normal tracking-[-0.03em] leading-[1.1] text-black">projects</h2><p class="text-[11px] sm:text-[12px] text-[#333333] mt-1">projects that I've made</p></div>
      <div class="grid grid-cols-1 md:grid-cols-[175px_210px_1fr] gap-y-8 md:gap-x-6 items-start">
        <nav class="flex flex-row md:flex-col flex-wrap gap-x-5 gap-y-3.5 text-[11.5px] leading-[1.35]">
          ${data.projects.map((p, i) => `<button type="button" data-idx="${i}" class="project-tab text-left cursor-pointer ${i === 0 ? 'font-bold text-black' : 'font-normal text-[#444444]'}">${escapeHtml(p.title)}</button>`).join('')}
        </nav>
        <div class="text-[11px] leading-[1.45] text-[#111111]">
          <div class="mb-3"><h3 class="font-bold text-black">date</h3><p id="project-date">${escapeHtml(firstProj.date)}</p></div>
          <div><h3 class="font-bold text-black">briefing</h3><p id="project-briefing">${escapeHtml(firstProj.briefing)}</p></div>
        </div>
        <div class="w-full min-w-0">
          <div id="project-preview-box" class="w-full h-[230px] sm:h-[260px] bg-[#D4D4D4] flex items-center justify-center overflow-hidden relative group border border-neutral-200">${renderInitialPreview(firstProj)}</div>
          <div class="mt-2.5 text-right"><a id="project-link" href="${escapeHtml(firstProj.websiteUrl || firstProj.mediaUrl || '#projects')}" target="_blank" rel="noopener noreferrer" class="inline-block text-[11px] font-bold text-black hover:underline">click to go to the website</a></div>
        </div>
      </div>
    </section>
    <section class="relative z-10 mb-28 sm:mb-36">
      <h2 class="text-[32px] sm:text-[38px] font-normal tracking-[-0.03em] leading-[1.1] text-black mb-8">tech stack</h2>
      <div class="space-y-4 text-[10.5px] sm:text-[11.5px] text-[#222222]">
        ${data.techStack.map((t) => `<div class="flex items-baseline justify-between"><span>${escapeHtml(t.category)}</span><span class="tech-leader opacity-0 sm:opacity-35"></span><span>${escapeHtml(t.items)}</span></div>`).join('')}
      </div>
    </section>
  </main>
</body>
</html>`;

    const blob = new Blob([htmlOutput], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'index.html';
    a.click();
    URL.revokeObjectURL(url);
    showToast('File index.html berhasil di-generate & diunduh!');
  }

  // Upload screenshot handler
  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadStatus({ text: `Mengupload ${file.name}...`, isError: false });

    try {
      const formData = new FormData();
      formData.append('image', file);

      const res = await fetch('/api/admin/upload-preview', {
        method: 'POST',
        body: formData,
      });

      const payload = (await res.json()) as { url?: string; message?: string };
      if (!res.ok || !payload.url) {
        const msg = payload.message || 'Gagal mengupload gambar.';
        setUploadStatus({ text: msg, isError: true });
        showToast(msg, true);
        return;
      }

      setProjForm((prev) => ({ ...prev, mediaUrl: payload.url! }));
      setUploadStatus({ text: `Terupload: ${payload.url}`, isError: false });
      showToast(payload.message || 'Screenshot berhasil diupload!');
    } catch {
      setUploadStatus({ text: 'Terjadi kesalahan jaringan saat upload.', isError: true });
      showToast('Gagal mengupload gambar.', true);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  // Header link handlers
  function handleHeaderSubmit(e: React.FormEvent) {
    e.preventDefault();
    const nextLinks = [...(data.headerLinks ?? [])];
    if (headerEditIdx >= 0) {
      nextLinks[headerEditIdx] = headerForm;
      persistData({ ...data, headerLinks: nextLinks }, 'Header link diperbarui!');
    } else {
      nextLinks.push(headerForm);
      persistData({ ...data, headerLinks: nextLinks }, 'Header link ditambahkan!');
    }
    setHeaderEditIdx(-1);
    setHeaderForm({ label: '', url: '', visible: true });
  }

  function moveHeader(idx: number, dir: -1 | 1) {
    const current = data.headerLinks ?? [];
    const target = idx + dir;
    if (target < 0 || target >= current.length) return;
    const nextLinks = [...current];
    [nextLinks[idx], nextLinks[target]] = [nextLinks[target], nextLinks[idx]];
    persistData({ ...data, headerLinks: nextLinks }, 'Urutan header link diperbarui');
  }

  // Work handlers
  function handleWorkSubmit(e: React.FormEvent) {
    e.preventDefault();
    const nextWork = [...data.work];
    if (workEditIdx >= 0) {
      nextWork[workEditIdx] = workForm;
      persistData({ ...data, work: nextWork }, 'Work experience diperbarui!');
    } else {
      nextWork.push(workForm);
      persistData({ ...data, work: nextWork }, 'Work experience ditambahkan!');
    }
    setWorkEditIdx(-1);
    setWorkForm({ role: '', period: '', visible: true });
  }

  function moveWork(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.work.length) return;
    const nextWork = [...data.work];
    [nextWork[idx], nextWork[target]] = [nextWork[target], nextWork[idx]];
    persistData({ ...data, work: nextWork }, 'Urutan work experience diperbarui');
  }

  // Project handlers
  function handleProjectSubmit(e: React.FormEvent) {
    e.preventDefault();
    const nextProjects = [...data.projects];
    if (projEditIdx >= 0) {
      nextProjects[projEditIdx] = projForm;
      persistData({ ...data, projects: nextProjects }, 'Project berhasil diperbarui!');
    } else {
      nextProjects.push(projForm);
      persistData({ ...data, projects: nextProjects }, 'Project baru ditambahkan!');
    }
    setProjEditIdx(-1);
    setProjForm({
      title: '',
      date: '',
      briefing: '',
      previewType: 'iframe',
      mediaUrl: '',
      websiteUrl: '',
    });
    setUploadStatus(null);
  }

  function moveProject(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.projects.length) return;
    const nextProjects = [...data.projects];
    [nextProjects[idx], nextProjects[target]] = [nextProjects[target], nextProjects[idx]];
    persistData({ ...data, projects: nextProjects }, 'Urutan project diperbarui');
  }

  // Tech handlers
  function handleTechSubmit(e: React.FormEvent) {
    e.preventDefault();
    const nextTech = [...data.techStack];
    if (techEditIdx >= 0) {
      nextTech[techEditIdx] = techForm;
      persistData({ ...data, techStack: nextTech }, 'Tech stack diperbarui!');
    } else {
      nextTech.push(techForm);
      persistData({ ...data, techStack: nextTech }, 'Tech stack ditambahkan!');
    }
    setTechEditIdx(-1);
    setTechForm({ category: '', items: '' });
  }

  function moveTech(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.techStack.length) return;
    const nextTech = [...data.techStack];
    [nextTech[idx], nextTech[target]] = [nextTech[target], nextTech[idx]];
    persistData({ ...data, techStack: nextTech }, 'Urutan tech stack diperbarui');
  }

  // Blog handlers
  function resetBlogForm() {
    setBlogEditIdx(-1);
    setBlogSlugTouched(false);
    setBlogForm({
      title: '',
      slug: '',
      date: new Date().toISOString().slice(0, 10),
      readTime: '',
      tag: 'engineering',
      category: 'blogs',
      summary: '',
      contentText: '',
      visible: true,
    });
  }

  function handleBlogSubmit(e: React.FormEvent) {
    e.preventDefault();
    const paragraphs = blogForm.contentText
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean);
    const resolvedSlug =
      slugifyTitle(blogForm.slug || blogForm.title) || `post-${(data.blogs ?? []).length + 1}`;
    const newPost: BlogPost = {
      title: blogForm.title.trim(),
      slug: resolvedSlug,
      date: blogForm.date.trim() || new Date().toISOString().slice(0, 10),
      readTime: blogForm.readTime.trim() || estimateReadTime(blogForm.contentText),
      tag: blogForm.tag.trim().replace(/^#/, '') || 'general',
      category: blogForm.category,
      summary: blogForm.summary.trim(),
      content: paragraphs.length > 0 ? paragraphs : [blogForm.summary.trim()],
      visible: blogForm.visible,
    };

    const nextBlogs = [...(data.blogs ?? [])];
    if (blogEditIdx >= 0) {
      nextBlogs[blogEditIdx] = newPost;
      persistData({ ...data, blogs: nextBlogs }, 'Artikel blog berhasil diperbarui!');
    } else {
      nextBlogs.unshift(newPost);
      persistData({ ...data, blogs: nextBlogs }, 'Artikel blog baru diterbitkan!');
    }
    resetBlogForm();
  }

  function moveBlog(idx: number, dir: -1 | 1) {
    const current = data.blogs ?? [];
    const target = idx + dir;
    if (target < 0 || target >= current.length) return;
    const nextBlogs = [...current];
    [nextBlogs[idx], nextBlogs[target]] = [nextBlogs[target], nextBlogs[idx]];
    persistData({ ...data, blogs: nextBlogs }, 'Urutan artikel blog diperbarui');
  }

  const techTagsPreview = techForm.items
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <div className="bg-[#FAFAFA] text-black font-sans antialiased min-h-screen flex flex-col">
      {/* TOAST BANNER */}
      <div
        className={`fixed bottom-5 right-5 z-50 pointer-events-none transition-all duration-200 bg-black text-white font-mono text-[11px] px-4 py-2.5 rounded-lg shadow-xl border border-neutral-800 flex items-center gap-2 ${
          toast ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
        }`}
      >
        <span className={`w-1.5 h-1.5 rounded-full ${toast?.isError ? 'bg-red-400' : 'bg-emerald-400'}`} />
        <span>{toast?.message ?? ''}</span>
      </div>

      {/* HEADER */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-neutral-200">
        <div className="max-w-[1140px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div className="w-8 h-8 rounded-full bg-black text-white font-mono text-sm flex items-center justify-center font-bold select-none">
              r
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-semibold tracking-tight leading-none text-black">
                  Portfolio CMS / Admin
                </h1>
                <span className="hidden sm:inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 font-mono text-[10px]">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  {adminEmail}
                </span>
              </div>
              <p className="text-[11px] font-mono text-neutral-500 mt-1">
                route: <span className="text-black">/admin</span> &bull; storage: Upstash Redis + Vercel Blob
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden md:inline-block px-3 py-1.5 rounded-lg bg-white hover:bg-neutral-100 text-black font-mono text-[11px] font-medium transition-colors border border-neutral-300"
            >
              Lihat Portfolio ↗
            </Link>
            <button
              type="button"
              onClick={handleExportJSON}
              className="px-3 py-1.5 rounded-lg bg-white hover:bg-neutral-100 text-black font-mono text-[11px] font-medium transition-colors cursor-pointer border border-neutral-300"
            >
              Export JSON
            </button>
            <button
              type="button"
              onClick={handleExportHTML}
              className="px-3 py-1.5 rounded-lg bg-black hover:bg-neutral-800 text-white font-mono text-[11px] font-medium transition-colors cursor-pointer"
            >
              Export HTML
            </button>
            <div className="h-5 w-[1px] bg-neutral-200 mx-1 hidden sm:block" />
            <button
              type="button"
              onClick={handleLogout}
              className="px-3 py-1.5 rounded-lg bg-white hover:bg-red-50 text-neutral-700 hover:text-red-600 font-mono text-[11px] transition-colors border border-neutral-200 hover:border-red-200 cursor-pointer"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* MAIN WORKSPACE */}
      <div className="max-w-[1140px] w-full mx-auto px-4 sm:px-8 py-8 flex-1">
        <div className="grid grid-cols-1 lg:grid-cols-[230px_1fr] gap-8 items-start">
          {/* SIDEBAR */}
          <aside className="bg-white border border-neutral-200 rounded-xl p-3 shadow-xs lg:sticky lg:top-24">
            <div className="px-3 py-2 mb-1">
              <p className="font-mono text-[10px] uppercase tracking-wider text-neutral-400">
                Content Modules
              </p>
            </div>
            <nav aria-label="Admin Navigation" className="flex flex-row lg:flex-col gap-1 overflow-x-auto pb-1 lg:pb-0">
              {(
                [
                  { key: 'overview', label: 'Overview & Profil', count: null },
                  { key: 'header', label: 'Header Links', count: (data.headerLinks ?? []).length },
                  { key: 'work', label: 'Work Experience', count: data.work.length },
                  { key: 'projects', label: 'Projects & Preview', count: data.projects.length },
                  { key: 'tech', label: 'Tech Stack', count: data.techStack.length },
                  { key: 'blogs', label: 'Blogs & Research', count: (data.blogs ?? []).length },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors cursor-pointer shrink-0 text-left ${
                    activeTab === tab.key
                      ? 'bg-black text-white'
                      : 'text-neutral-600 hover:text-black hover:bg-neutral-100'
                  }`}
                >
                  <span>{tab.label}</span>
                  {tab.count !== null && (
                    <span
                      className={`font-mono text-[10px] px-1.5 py-0.5 rounded ${
                        activeTab === tab.key
                          ? 'bg-neutral-800 text-neutral-200'
                          : 'bg-neutral-100 text-neutral-600'
                      }`}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              ))}
            </nav>

            <div className="hidden lg:block border-t border-neutral-100 mt-4 pt-3 px-3">
              <button
                type="button"
                onClick={() =>
                  setConfirmState({
                    title: 'Reset Data ke Awal?',
                    description: 'Semua perubahan akan dikembalikan ke data default Rakai.',
                    onConfirm: handleResetData,
                  })
                }
                className="w-full text-left font-mono text-[11px] text-neutral-400 hover:text-red-600 transition-colors cursor-pointer py-1"
              >
                ↺ Reset Default Data
              </button>
            </div>
          </aside>

          {/* PANELS */}
          <main className="min-w-0 space-y-6">
            {/* PANEL 1: OVERVIEW & PROFILE */}
            {activeTab === 'overview' && (
              <section className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white border border-neutral-200 rounded-xl p-5">
                    <p className="font-mono text-[11px] text-neutral-500">Header Links</p>
                    <p className="text-2xl font-semibold tracking-tight mt-1 tabular-nums">
                      {(data.headerLinks ?? []).length}
                    </p>
                    <p className="text-[11px] text-neutral-400 mt-1">Navigasi atas web</p>
                  </div>
                  <div className="bg-white border border-neutral-200 rounded-xl p-5">
                    <p className="font-mono text-[11px] text-neutral-500">Work Entries</p>
                    <p className="text-2xl font-semibold tracking-tight mt-1 tabular-nums">{data.work.length}</p>
                    <p className="text-[11px] text-neutral-400 mt-1">Riwayat kerja &amp; tim</p>
                  </div>
                  <div className="bg-white border border-neutral-200 rounded-xl p-5">
                    <p className="font-mono text-[11px] text-neutral-500">Projects</p>
                    <p className="text-2xl font-semibold tracking-tight mt-1 tabular-nums">{data.projects.length}</p>
                    <p className="text-[11px] text-neutral-400 mt-1">Showcase interaktif</p>
                  </div>
                  <div className="bg-white border border-neutral-200 rounded-xl p-5">
                    <p className="font-mono text-[11px] text-neutral-500">Tech Categories</p>
                    <p className="text-2xl font-semibold tracking-tight mt-1 tabular-nums">{data.techStack.length}</p>
                    <p className="text-[11px] text-neutral-400 mt-1">Kelompok teknologi</p>
                  </div>
                  <div className="bg-white border border-neutral-200 rounded-xl p-5">
                    <p className="font-mono text-[11px] text-neutral-500">Blogs &amp; Research</p>
                    <p className="text-2xl font-semibold tracking-tight mt-1 tabular-nums">
                      {(data.blogs ?? []).length}
                    </p>
                    <p className="text-[11px] text-neutral-400 mt-1">Tulisan di /blogs</p>
                  </div>
                </div>

                <div className="bg-white border border-neutral-200 rounded-xl p-6 sm:p-8">
                  <div className="mb-6">
                    <h2 className="text-base font-semibold tracking-tight">Identitas Utama &amp; Footer</h2>
                    <p className="text-xs text-neutral-500 mt-0.5">
                      Mengatur teks Hero, informasi kontak email, avatar, dan watermark monospace pada bagian bawah halaman.
                    </p>
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      persistData({ ...data, profile: profileForm }, 'Profil & Footer berhasil diperbarui!');
                    }}
                    className="space-y-5 max-w-2xl"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="hero-title" className="block text-xs font-medium text-neutral-700 mb-1.5">
                          Hero Title
                        </label>
                        <input
                          id="hero-title"
                          type="text"
                          required
                          value={profileForm.heroTitle}
                          onChange={(e) => setProfileForm({ ...profileForm, heroTitle: e.target.value })}
                          className="w-full px-3.5 py-2 rounded-lg border border-neutral-300 text-sm focus:outline-none focus:border-black"
                        />
                      </div>
                      <div>
                        <label htmlFor="hero-subtitle" className="block text-xs font-medium text-neutral-700 mb-1.5">
                          Hero Subtitle / Role
                        </label>
                        <input
                          id="hero-subtitle"
                          type="text"
                          required
                          value={profileForm.heroSubtitle}
                          onChange={(e) => setProfileForm({ ...profileForm, heroSubtitle: e.target.value })}
                          className="w-full px-3.5 py-2 rounded-lg border border-neutral-300 text-sm focus:outline-none focus:border-black"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="contact-email" className="block text-xs font-medium text-neutral-700 mb-1.5">
                          Email Kontak (Footer Card)
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          required
                          value={profileForm.email}
                          onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                          className="w-full px-3.5 py-2 rounded-lg border border-neutral-300 text-sm font-mono focus:outline-none focus:border-black"
                        />
                      </div>
                      <div>
                        <label htmlFor="avatar-url" className="block text-xs font-medium text-neutral-700 mb-1.5">
                          URL Foto Avatar
                        </label>
                        <input
                          id="avatar-url"
                          type="url"
                          value={profileForm.avatarUrl}
                          onChange={(e) => setProfileForm({ ...profileForm, avatarUrl: e.target.value })}
                          placeholder="https://..."
                          className="w-full px-3.5 py-2 rounded-lg border border-neutral-300 text-sm font-mono focus:outline-none focus:border-black"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-neutral-700 mb-1.5">
                        Footer Watermark Lines (3 Baris Monospace)
                      </label>
                      <div className="grid grid-cols-3 gap-3">
                        <input
                          type="text"
                          value={profileForm.watermark1}
                          onChange={(e) => setProfileForm({ ...profileForm, watermark1: e.target.value })}
                          placeholder="rakai"
                          className="w-full px-3.5 py-2 rounded-lg border border-neutral-300 text-sm font-mono focus:outline-none focus:border-black"
                        />
                        <input
                          type="text"
                          value={profileForm.watermark2}
                          onChange={(e) => setProfileForm({ ...profileForm, watermark2: e.target.value })}
                          placeholder="ahmad"
                          className="w-full px-3.5 py-2 rounded-lg border border-neutral-300 text-sm font-mono focus:outline-none focus:border-black"
                        />
                        <input
                          type="text"
                          value={profileForm.watermark3}
                          onChange={(e) => setProfileForm({ ...profileForm, watermark3: e.target.value })}
                          placeholder="maulana"
                          className="w-full px-3.5 py-2 rounded-lg border border-neutral-300 text-sm font-mono focus:outline-none focus:border-black"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="px-5 py-2.5 rounded-lg bg-black text-white text-xs font-medium hover:bg-neutral-800 transition-colors cursor-pointer"
                    >
                      Simpan Perubahan Profil
                    </button>
                  </form>
                </div>

                <div className="bg-white border border-neutral-200 rounded-xl p-6">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <h3 className="text-sm font-semibold">Backend API Payload Preview (JSON)</h3>
                      <p className="text-xs text-neutral-500 mt-0.5">
                        Tersinkronisasi dengan Next.js endpoint <span className="font-mono">/api/admin/portfolio</span>.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowJson((v) => !v)}
                      className="px-3 py-1.5 rounded-lg border border-neutral-300 font-mono text-[11px] hover:bg-neutral-100 cursor-pointer"
                    >
                      {showJson ? 'Sembunyikan JSON' : 'Tampilkan JSON'}
                    </button>
                  </div>
                  {showJson && (
                    <pre className="mt-4 bg-[#0A0A0A] text-neutral-200 font-mono text-[11px] leading-relaxed p-4 rounded-lg overflow-x-auto max-h-[320px]">
                      {JSON.stringify(data, null, 2)}
                    </pre>
                  )}
                </div>
              </section>
            )}

            {/* PANEL 2: HEADER LINKS */}
            {activeTab === 'header' && (
              <section className="space-y-6">
                <div className="bg-white border border-neutral-200 rounded-xl p-6 sm:p-8">
                  <h2 className="text-base font-semibold tracking-tight mb-1">
                    {headerEditIdx >= 0 ? 'Edit Header Link' : 'Tambah Header Link'}
                  </h2>
                  <p className="text-xs text-neutral-500 mb-6">
                    Kelola link navigasi minimalis di bagian atas halaman portofolio (contoh: github, linkedIn, blogs).
                  </p>

                  <form onSubmit={handleHeaderSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-[200px_1fr_140px] gap-4">
                      <div>
                        <label htmlFor="header-label" className="block text-xs font-medium text-neutral-700 mb-1.5">
                          Label Teks
                        </label>
                        <input
                          id="header-label"
                          type="text"
                          required
                          value={headerForm.label}
                          onChange={(e) => setHeaderForm({ ...headerForm, label: e.target.value })}
                          placeholder="github"
                          className="w-full px-3.5 py-2 rounded-lg border border-neutral-300 text-sm focus:outline-none focus:border-black"
                        />
                      </div>
                      <div>
                        <label htmlFor="header-url" className="block text-xs font-medium text-neutral-700 mb-1.5">
                          URL / Tujuan
                        </label>
                        <input
                          id="header-url"
                          type="text"
                          required
                          value={headerForm.url}
                          onChange={(e) => setHeaderForm({ ...headerForm, url: e.target.value })}
                          placeholder="https://github.com/username atau /blogs"
                          className="w-full px-3.5 py-2 rounded-lg border border-neutral-300 text-sm font-mono focus:outline-none focus:border-black"
                        />
                      </div>
                      <div>
                        <label htmlFor="header-visible" className="block text-xs font-medium text-neutral-700 mb-1.5">
                          Visibilitas
                        </label>
                        <select
                          id="header-visible"
                          value={headerForm.visible ? 'true' : 'false'}
                          onChange={(e) => setHeaderForm({ ...headerForm, visible: e.target.value === 'true' })}
                          className="w-full px-3 py-2 rounded-lg border border-neutral-300 text-sm bg-white focus:outline-none focus:border-black"
                        >
                          <option value="true">Published</option>
                          <option value="false">Hidden (Draft)</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="submit"
                        className="px-5 py-2 rounded-lg bg-black text-white text-xs font-medium hover:bg-neutral-800 transition-colors cursor-pointer"
                      >
                        {headerEditIdx >= 0 ? 'Update Link' : 'Tambah Link'}
                      </button>
                      {headerEditIdx >= 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            setHeaderEditIdx(-1);
                            setHeaderForm({ label: '', url: '', visible: true });
                          }}
                          className="px-4 py-2 rounded-lg border border-neutral-300 text-xs text-neutral-600 hover:text-black cursor-pointer"
                        >
                          Batal Edit
                        </button>
                      )}
                    </div>
                  </form>

                  {/* Live Header Preview */}
                  <div className="mt-6 pt-5 border-t border-neutral-100">
                    <p className="font-mono text-[11px] uppercase tracking-wider text-neutral-400 mb-2.5">
                      Live Preview Header
                    </p>
                    <div className="bg-white border border-neutral-200 rounded-lg px-6 py-4">
                      {(data.headerLinks ?? []).filter((l) => l.visible !== false).length === 0 ? (
                        <span className="text-xs text-neutral-400">Tidak ada link yang ditampilkan.</span>
                      ) : (
                        <nav className="flex flex-wrap items-center gap-6 sm:gap-8">
                          {(data.headerLinks ?? [])
                            .filter((l) => l.visible !== false)
                            .map((link, idx) => (
                              <span
                                key={`${link.label}-${idx}`}
                                className="text-[13px] font-normal text-[#111111]"
                              >
                                {link.label}
                              </span>
                            ))}
                        </nav>
                      )}
                    </div>
                  </div>
                </div>

                <div className="bg-white border border-neutral-200 rounded-xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-mono text-xs uppercase tracking-wider text-neutral-500">
                      Daftar Header Links
                    </h3>
                    <span className="font-mono text-[11px] text-neutral-400">Gunakan ↑ ↓ untuk mengatur urutan</span>
                  </div>
                  <ul className="divide-y divide-neutral-100">
                    {(data.headerLinks ?? []).length === 0 ? (
                      <li className="py-6 text-center text-xs text-neutral-400">Belum ada header link.</li>
                    ) : (
                      (data.headerLinks ?? []).map((item, idx) => (
                        <li
                          key={`${item.label}-${idx}`}
                          className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="text-sm font-medium text-black truncate">{item.label}</p>
                              {item.visible === false ? (
                                <span className="px-2 py-0.5 rounded bg-neutral-100 text-neutral-500 font-mono text-[10px]">
                                  Hidden
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-mono text-[10px]">
                                  Published
                                </span>
                              )}
                            </div>
                            <p className="text-xs font-mono text-neutral-500 mt-0.5 truncate">{item.url}</p>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => moveHeader(idx, -1)}
                              className="px-2 py-1 rounded border border-neutral-200 text-xs disabled:opacity-30 hover:bg-neutral-100 cursor-pointer"
                            >
                              ↑
                            </button>
                            <button
                              type="button"
                              disabled={idx === (data.headerLinks ?? []).length - 1}
                              onClick={() => moveHeader(idx, 1)}
                              className="px-2 py-1 rounded border border-neutral-200 text-xs disabled:opacity-30 hover:bg-neutral-100 cursor-pointer"
                            >
                              ↓
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setHeaderEditIdx(idx);
                                setHeaderForm({ ...item });
                              }}
                              className="px-2.5 py-1 rounded border border-neutral-300 text-xs hover:bg-neutral-100 cursor-pointer"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmState({
                                  title: 'Hapus Header Link?',
                                  description: `Hapus "${item.label}" secara permanen?`,
                                  onConfirm: () => {
                                    const nextLinks = (data.headerLinks ?? []).filter((_, i) => i !== idx);
                                    persistData({ ...data, headerLinks: nextLinks }, 'Header link dihapus');
                                  },
                                })
                              }
                              className="px-2.5 py-1 rounded border border-red-200 text-red-600 text-xs hover:bg-red-50 cursor-pointer"
                            >
                              Hapus
                            </button>
                          </div>
                        </li>
                      ))
                    )}
                  </ul>
                </div>
              </section>
            )}

            {/* PANEL 2: WORK EXPERIENCE */}
            {activeTab === 'work' && (
              <section className="space-y-6">
                <div className="bg-white border border-neutral-200 rounded-xl p-6 sm:p-8">
                  <h2 className="text-base font-semibold tracking-tight mb-1">
                    {workEditIdx >= 0 ? 'Edit Work Experience' : 'Tambah Work Experience'}
                  </h2>
                  <p className="text-xs text-neutral-500 mb-6">
                    Kelola daftar pengalaman kerja, proyek kolaborasi, atau organisasi di bagian atas portofolio.
                  </p>

                  <form onSubmit={handleWorkSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-[1fr_170px_140px] gap-4">
                      <div>
                        <label htmlFor="work-role" className="block text-xs font-medium text-neutral-700 mb-1.5">
                          Judul / Posisi
                        </label>
                        <input
                          id="work-role"
                          type="text"
                          required
                          value={workForm.role}
                          onChange={(e) => setWorkForm({ ...workForm, role: e.target.value })}
                          placeholder="Gadjah Mada Robotic Team (ORCA)"
                          className="w-full px-3.5 py-2 rounded-lg border border-neutral-300 text-sm focus:outline-none focus:border-black"
                        />
                      </div>
                      <div>
                        <label htmlFor="work-period" className="block text-xs font-medium text-neutral-700 mb-1.5">
                          Periode
                        </label>
                        <input
                          id="work-period"
                          type="text"
                          required
                          value={workForm.period}
                          onChange={(e) => setWorkForm({ ...workForm, period: e.target.value })}
                          placeholder="2025-now"
                          className="w-full px-3.5 py-2 rounded-lg border border-neutral-300 text-sm font-mono focus:outline-none focus:border-black"
                        />
                      </div>
                      <div>
                        <label htmlFor="work-visible" className="block text-xs font-medium text-neutral-700 mb-1.5">
                          Visibilitas
                        </label>
                        <select
                          id="work-visible"
                          value={workForm.visible ? 'true' : 'false'}
                          onChange={(e) => setWorkForm({ ...workForm, visible: e.target.value === 'true' })}
                          className="w-full px-3 py-2 rounded-lg border border-neutral-300 text-sm bg-white focus:outline-none focus:border-black"
                        >
                          <option value="true">Published</option>
                          <option value="false">Hidden (Draft)</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="submit"
                        className="px-5 py-2 rounded-lg bg-black text-white text-xs font-medium hover:bg-neutral-800 transition-colors cursor-pointer"
                      >
                        {workEditIdx >= 0 ? 'Update Item' : 'Tambah Item'}
                      </button>
                      {workEditIdx >= 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            setWorkEditIdx(-1);
                            setWorkForm({ role: '', period: '', visible: true });
                          }}
                          className="px-4 py-2 rounded-lg border border-neutral-300 text-xs text-neutral-600 hover:text-black cursor-pointer"
                        >
                          Batal Edit
                        </button>
                      )}
                    </div>
                  </form>
                </div>

                <div className="bg-white border border-neutral-200 rounded-xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-mono text-xs uppercase tracking-wider text-neutral-500">
                      Daftar Work Experience
                    </h3>
                    <span className="font-mono text-[11px] text-neutral-400">Gunakan ↑ ↓ untuk mengatur urutan</span>
                  </div>
                  <ul className="divide-y divide-neutral-100">
                    {data.work.length === 0 ? (
                      <li className="py-6 text-center text-xs text-neutral-400">Belum ada work experience.</li>
                    ) : (
                      data.work.map((item, idx) => (
                        <li
                          key={`${item.role}-${idx}`}
                          className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="text-sm font-medium text-black truncate">{item.role}</p>
                              {item.visible === false ? (
                                <span className="px-2 py-0.5 rounded bg-neutral-100 text-neutral-500 font-mono text-[10px]">
                                  Hidden
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-mono text-[10px]">
                                  Published
                                </span>
                              )}
                            </div>
                            <p className="text-xs font-mono text-neutral-500 mt-0.5">{item.period}</p>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => moveWork(idx, -1)}
                              className="px-2 py-1 rounded border border-neutral-200 text-xs disabled:opacity-30 hover:bg-neutral-100 cursor-pointer"
                            >
                              ↑
                            </button>
                            <button
                              type="button"
                              disabled={idx === data.work.length - 1}
                              onClick={() => moveWork(idx, 1)}
                              className="px-2 py-1 rounded border border-neutral-200 text-xs disabled:opacity-30 hover:bg-neutral-100 cursor-pointer"
                            >
                              ↓
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setWorkEditIdx(idx);
                                setWorkForm({ ...item });
                              }}
                              className="px-2.5 py-1 rounded border border-neutral-300 text-xs hover:bg-neutral-100 cursor-pointer"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmState({
                                  title: 'Hapus Work Experience?',
                                  description: `Hapus "${item.role}" secara permanen?`,
                                  onConfirm: () => {
                                    const nextWork = data.work.filter((_, i) => i !== idx);
                                    persistData({ ...data, work: nextWork }, 'Work experience dihapus');
                                  },
                                })
                              }
                              className="px-2.5 py-1 rounded border border-red-200 text-red-600 text-xs hover:bg-red-50 cursor-pointer"
                            >
                              Hapus
                            </button>
                          </div>
                        </li>
                      ))
                    )}
                  </ul>
                </div>
              </section>
            )}

            {/* PANEL 3: PROJECTS & PREVIEW */}
            {activeTab === 'projects' && (
              <section className="space-y-6">
                <div className="bg-white border border-neutral-200 rounded-xl p-6 sm:p-8">
                  <h2 className="text-base font-semibold tracking-tight mb-1">
                    {projEditIdx >= 0 ? `Edit Project: ${projForm.title}` : 'Tambah Project Baru'}
                  </h2>
                  <p className="text-xs text-neutral-500 mb-6">
                    Atur detail project dan uji tampilan kotak preview (<span className="font-mono">iframe</span> atau{' '}
                    <span className="font-mono">screenshot</span>) secara langsung di sebelah kanan sebelum menyimpan.
                  </p>

                  <div className="grid grid-cols-1 xl:grid-cols-[1fr_300px] gap-8 items-start">
                    <form onSubmit={handleProjectSubmit} className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-[1fr_160px] gap-4">
                        <div>
                          <label htmlFor="proj-title" className="block text-xs font-medium text-neutral-700 mb-1.5">
                            Judul Project
                          </label>
                          <input
                            id="proj-title"
                            type="text"
                            required
                            value={projForm.title}
                            onChange={(e) => setProjForm({ ...projForm, title: e.target.value })}
                            placeholder="Web Profile Dokter Hewan Fanina"
                            className="w-full px-3.5 py-2 rounded-lg border border-neutral-300 text-sm focus:outline-none focus:border-black"
                          />
                        </div>
                        <div>
                          <label htmlFor="proj-date" className="block text-xs font-medium text-neutral-700 mb-1.5">
                            Tahun (Date)
                          </label>
                          <input
                            id="proj-date"
                            type="text"
                            required
                            value={projForm.date}
                            onChange={(e) => setProjForm({ ...projForm, date: e.target.value })}
                            placeholder="2024-2025"
                            className="w-full px-3.5 py-2 rounded-lg border border-neutral-300 text-sm font-mono focus:outline-none focus:border-black"
                          />
                        </div>
                      </div>

                      <div>
                        <label htmlFor="proj-briefing" className="block text-xs font-medium text-neutral-700 mb-1.5">
                          Briefing / Deskripsi Project
                        </label>
                        <textarea
                          id="proj-briefing"
                          rows={4}
                          required
                          value={projForm.briefing}
                          onChange={(e) => setProjForm({ ...projForm, briefing: e.target.value })}
                          placeholder="Deskripsi singkat tentang tujuan project, arsitektur sistem, dan hasil yang dicapai..."
                          className="w-full px-3.5 py-2 rounded-lg border border-neutral-300 text-sm focus:outline-none focus:border-black"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                          <label htmlFor="proj-mode" className="block text-xs font-medium text-neutral-700 mb-1.5">
                            Tipe Kotak Preview
                          </label>
                          <select
                            id="proj-mode"
                            value={projForm.previewType}
                            onChange={(e) =>
                              setProjForm({ ...projForm, previewType: e.target.value as PreviewType })
                            }
                            className="w-full px-3 py-2 rounded-lg border border-neutral-300 text-sm bg-white focus:outline-none focus:border-black"
                          >
                            <option value="iframe">Live Website (iframe)</option>
                            <option value="image">Screenshot (image)</option>
                            <option value="placeholder">Kotak Abu Minimalis</option>
                          </select>
                        </div>
                        <div>
                          <label htmlFor="proj-media" className="block text-xs font-medium text-neutral-700 mb-1.5">
                            Media / Preview URL
                          </label>
                          <input
                            id="proj-media"
                            type="text"
                            value={projForm.mediaUrl}
                            onChange={(e) => setProjForm({ ...projForm, mediaUrl: e.target.value })}
                            placeholder="https://... atau /uploads/..."
                            className="w-full px-3.5 py-2 rounded-lg border border-neutral-300 text-sm font-mono focus:outline-none focus:border-black"
                          />
                        </div>
                        <div>
                          <label htmlFor="proj-link" className="block text-xs font-medium text-neutral-700 mb-1.5">
                            Website URL (Link Tujuan)
                          </label>
                          <input
                            id="proj-link"
                            type="url"
                            value={projForm.websiteUrl}
                            onChange={(e) => setProjForm({ ...projForm, websiteUrl: e.target.value })}
                            placeholder="https://example.com"
                            className="w-full px-3.5 py-2 rounded-lg border border-neutral-300 text-sm font-mono focus:outline-none focus:border-black"
                          />
                        </div>
                      </div>

                      {projForm.previewType === 'image' && (
                        <div className="rounded-xl border border-dashed border-neutral-300 bg-[#FAFAFA] p-4">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div>
                              <label htmlFor="proj-file-upload" className="block text-xs font-medium text-black">
                                Upload Foto Screenshot
                              </label>
                              <p className="text-[11px] text-neutral-500 mt-0.5">
                                Format PNG, JPG, WEBP, atau GIF (maks. 5MB). URL preview akan terisi otomatis.
                              </p>
                            </div>
                            <label
                              htmlFor="proj-file-upload"
                              className="px-3.5 py-2 rounded-lg bg-white border border-neutral-300 hover:bg-neutral-100 text-xs font-mono text-black transition-colors cursor-pointer shrink-0 text-center"
                            >
                              {uploading ? 'Uploading...' : 'Pilih Gambar...'}
                            </label>
                            <input
                              id="proj-file-upload"
                              type="file"
                              accept="image/png,image/jpeg,image/webp,image/gif"
                              onChange={handleFileUpload}
                              className="hidden"
                            />
                          </div>
                          {uploadStatus && (
                            <p
                              className={`font-mono text-[11px] mt-2 ${
                                uploadStatus.isError ? 'text-red-600' : 'text-neutral-600'
                              }`}
                            >
                              {uploadStatus.text}
                            </p>
                          )}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-2 pt-2">
                        <button
                          type="submit"
                          className="px-5 py-2.5 rounded-lg bg-black text-white text-xs font-medium hover:bg-neutral-800 transition-colors cursor-pointer"
                        >
                          {projEditIdx >= 0 ? 'Update Project' : 'Simpan Project'}
                        </button>
                        {projEditIdx >= 0 && (
                          <button
                            type="button"
                            onClick={() => {
                              setProjEditIdx(-1);
                              setProjForm({
                                title: '',
                                date: '',
                                briefing: '',
                                previewType: 'iframe',
                                mediaUrl: '',
                                websiteUrl: '',
                              });
                              setUploadStatus(null);
                            }}
                            className="px-4 py-2.5 rounded-lg border border-neutral-300 text-xs text-neutral-600 hover:text-black cursor-pointer"
                          >
                            Batal Edit
                          </button>
                        )}
                      </div>
                    </form>

                    {/* LIVE MINI-PREVIEW BOX */}
                    <div className="bg-[#FAFAFA] border border-neutral-200 rounded-xl p-4">
                      <div className="flex items-center justify-between mb-2.5">
                        <span className="font-mono text-[10px] uppercase tracking-wider text-neutral-500">
                          Live Mini-Preview Box
                        </span>
                        <span className="font-mono text-[10px] text-neutral-500">{projForm.previewType}</span>
                      </div>

                      <div
                        ref={miniPreviewRef}
                        className="w-full h-[195px] bg-[#D4D4D4] border border-neutral-300 overflow-hidden flex items-center justify-center relative"
                      >
                        {projForm.previewType === 'iframe' && projForm.mediaUrl ? (
                          <div className="mini-iframe-wrapper">
                            <iframe
                              src={projForm.mediaUrl}
                              title="Mini Iframe Preview"
                              loading="lazy"
                              sandbox="allow-scripts allow-same-origin"
                              style={{
                                position: 'absolute',
                                top: 0,
                                left: 0,
                                width: '1280px',
                                height: `${miniScale.height}px`,
                                transform: `scale(${miniScale.scale})`,
                                transformOrigin: '0 0',
                                border: 0,
                                background: '#fff',
                              }}
                            />
                          </div>
                        ) : projForm.previewType === 'image' && projForm.mediaUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={projForm.mediaUrl}
                            alt="Screenshot Preview"
                            className="w-full h-full object-contain object-center"
                          />
                        ) : (
                          <span className="font-mono text-[11px] text-neutral-600 px-3 text-center">
                            {projForm.title || 'Project'} — Kotak Abu Minimalis
                          </span>
                        )}
                      </div>

                      <p className="text-[11px] text-neutral-500 mt-2.5 leading-relaxed">
                        Catatan: Jika website target memblokir <span className="font-mono">X-Frame-Options</span>, gunakan mode{' '}
                        <strong>Screenshot (image)</strong> agar tampilan selalu muncul.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-white border border-neutral-200 rounded-xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-mono text-xs uppercase tracking-wider text-neutral-500">
                      Daftar Projects Tersimpan
                    </h3>
                    <span className="font-mono text-[11px] text-neutral-400">
                      Urutan pertama akan tampil aktif secara default
                    </span>
                  </div>
                  <div className="space-y-3">
                    {data.projects.length === 0 ? (
                      <p className="py-6 text-center text-xs text-neutral-400">Belum ada project tersimpan.</p>
                    ) : (
                      data.projects.map((proj, idx) => (
                        <div
                          key={`${proj.title}-${idx}`}
                          className="border border-neutral-200 rounded-xl p-4 bg-[#FAFAFA] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2 mb-1">
                              <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-black text-white">
                                #{idx + 1}
                              </span>
                              <h4 className="text-sm font-semibold text-black">{proj.title}</h4>
                              <span className="font-mono text-[11px] text-neutral-500">&bull; {proj.date}</span>
                              <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-neutral-200 text-neutral-700">
                                {proj.previewType}
                              </span>
                            </div>
                            <p className="text-xs text-neutral-600 line-clamp-2 max-w-2xl">{proj.briefing}</p>
                            {proj.websiteUrl && (
                              <p className="font-mono text-[11px] text-neutral-400 mt-1 truncate">{proj.websiteUrl}</p>
                            )}
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => moveProject(idx, -1)}
                              className="px-2 py-1 rounded bg-white border border-neutral-200 text-xs disabled:opacity-30 hover:bg-neutral-100 cursor-pointer"
                            >
                              ↑
                            </button>
                            <button
                              type="button"
                              disabled={idx === data.projects.length - 1}
                              onClick={() => moveProject(idx, 1)}
                              className="px-2 py-1 rounded bg-white border border-neutral-200 text-xs disabled:opacity-30 hover:bg-neutral-100 cursor-pointer"
                            >
                              ↓
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setProjEditIdx(idx);
                                setProjForm({ ...proj });
                                setUploadStatus(null);
                              }}
                              className="px-3 py-1 rounded bg-white border border-neutral-300 text-xs hover:bg-neutral-100 cursor-pointer"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmState({
                                  title: 'Hapus Project?',
                                  description: `Hapus project "${proj.title}" dari daftar?`,
                                  onConfirm: () => {
                                    const nextProjects = data.projects.filter((_, i) => i !== idx);
                                    persistData({ ...data, projects: nextProjects }, 'Project dihapus');
                                  },
                                })
                              }
                              className="px-3 py-1 rounded bg-white border border-red-200 text-red-600 text-xs hover:bg-red-50 cursor-pointer"
                            >
                              Hapus
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </section>
            )}

            {/* PANEL 4: TECH STACK */}
            {activeTab === 'tech' && (
              <section className="space-y-6">
                <div className="bg-white border border-neutral-200 rounded-xl p-6 sm:p-8">
                  <h2 className="text-base font-semibold tracking-tight mb-1">
                    {techEditIdx >= 0 ? 'Edit Kategori Tech Stack' : 'Tambah Kategori Tech Stack'}
                  </h2>
                  <p className="text-xs text-neutral-500 mb-6">
                    Kelompokkan teknologi berdasarkan peran (contoh: Backend, Database, Frontend, DevOps).
                  </p>

                  <form onSubmit={handleTechSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-[210px_1fr] gap-4">
                      <div>
                        <label htmlFor="tech-cat" className="block text-xs font-medium text-neutral-700 mb-1.5">
                          Nama Kategori
                        </label>
                        <input
                          id="tech-cat"
                          type="text"
                          required
                          value={techForm.category}
                          onChange={(e) => setTechForm({ ...techForm, category: e.target.value })}
                          placeholder="Backend"
                          className="w-full px-3.5 py-2 rounded-lg border border-neutral-300 text-sm focus:outline-none focus:border-black"
                        />
                      </div>
                      <div>
                        <label htmlFor="tech-items" className="block text-xs font-medium text-neutral-700 mb-1.5">
                          Daftar Teknologi (pisahkan dengan koma)
                        </label>
                        <input
                          id="tech-items"
                          type="text"
                          required
                          value={techForm.items}
                          onChange={(e) => setTechForm({ ...techForm, items: e.target.value })}
                          placeholder="Laravel, Node.js, Go, FastAPI"
                          className="w-full px-3.5 py-2 rounded-lg border border-neutral-300 text-sm focus:outline-none focus:border-black"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5 min-h-[26px]">
                      {techTagsPreview.map((tag, i) => (
                        <span
                          key={`${tag}-${i}`}
                          className="px-2 py-0.5 rounded bg-neutral-100 border border-neutral-200 font-mono text-[11px] text-neutral-700"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="submit"
                        className="px-5 py-2 rounded-lg bg-black text-white text-xs font-medium hover:bg-neutral-800 transition-colors cursor-pointer"
                      >
                        {techEditIdx >= 0 ? 'Update Tech Stack' : 'Tambah Tech Stack'}
                      </button>
                      {techEditIdx >= 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            setTechEditIdx(-1);
                            setTechForm({ category: '', items: '' });
                          }}
                          className="px-4 py-2 rounded-lg border border-neutral-300 text-xs text-neutral-600 hover:text-black cursor-pointer"
                        >
                          Batal Edit
                        </button>
                      )}
                    </div>
                  </form>
                </div>

                <div className="bg-white border border-neutral-200 rounded-xl p-6">
                  <h3 className="font-mono text-xs uppercase tracking-wider text-neutral-500 mb-4">
                    Daftar Kategori Tech Stack
                  </h3>
                  <ul className="divide-y divide-neutral-100">
                    {data.techStack.length === 0 ? (
                      <li className="py-6 text-center text-xs text-neutral-400">Belum ada kategori tech stack.</li>
                    ) : (
                      data.techStack.map((row, idx) => (
                        <li
                          key={`${row.category}-${idx}`}
                          className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div>
                            <p className="text-xs font-mono font-semibold text-black mb-1.5">{row.category}</p>
                            <div className="flex flex-wrap gap-1.5">
                              {row.items
                                .split(',')
                                .map((t) => t.trim())
                                .filter(Boolean)
                                .map((tag, i) => (
                                  <span
                                    key={`${tag}-${i}`}
                                    className="px-2 py-0.5 rounded bg-neutral-100 border border-neutral-200 font-mono text-[11px] text-neutral-800"
                                  >
                                    {tag}
                                  </span>
                                ))}
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => moveTech(idx, -1)}
                              className="px-2 py-1 rounded border border-neutral-200 text-xs disabled:opacity-30 hover:bg-neutral-100 cursor-pointer"
                            >
                              ↑
                            </button>
                            <button
                              type="button"
                              disabled={idx === data.techStack.length - 1}
                              onClick={() => moveTech(idx, 1)}
                              className="px-2 py-1 rounded border border-neutral-200 text-xs disabled:opacity-30 hover:bg-neutral-100 cursor-pointer"
                            >
                              ↓
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setTechEditIdx(idx);
                                setTechForm({ ...row });
                              }}
                              className="px-2.5 py-1 rounded border border-neutral-300 text-xs hover:bg-neutral-100 cursor-pointer"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmState({
                                  title: 'Hapus Kategori Tech Stack?',
                                  description: `Hapus kategori "${row.category}"?`,
                                  onConfirm: () => {
                                    const nextTech = data.techStack.filter((_, i) => i !== idx);
                                    persistData({ ...data, techStack: nextTech }, 'Tech stack dihapus');
                                  },
                                })
                              }
                              className="px-2.5 py-1 rounded border border-red-200 text-red-600 text-xs hover:bg-red-50 cursor-pointer"
                            >
                              Hapus
                            </button>
                          </div>
                        </li>
                      ))
                    )}
                  </ul>
                </div>
              </section>
            )}
            {/* PANEL 6: BLOGS / ARTIKEL */}
            {activeTab === 'blogs' && (
              <section className="space-y-6">
                <div className="bg-white border border-neutral-200 rounded-xl p-6 sm:p-8">
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-1">
                    <h2 className="text-base font-semibold tracking-tight">
                      {blogEditIdx >= 0 ? `Edit Tulisan: ${blogForm.title}` : 'Tulis Artikel / Research Baru'}
                    </h2>
                    <Link
                      href="/blogs"
                      target="_blank"
                      className="font-mono text-[11px] text-neutral-500 hover:text-black hover:underline underline-offset-4"
                    >
                      Buka /blogs ↗
                    </Link>
                  </div>
                  <p className="text-xs text-neutral-500 mb-6">
                    Pilih tujuan tampilan di section <span className="font-mono">Blogs</span> atau{' '}
                    <span className="font-mono">Research</span> pada halaman <span className="font-mono">/blogs</span>.
                  </p>

                  <form onSubmit={handleBlogSubmit} className="space-y-4">
                    <div>
                      <span className="block text-xs font-medium text-neutral-700 mb-1.5">
                        Tampilkan di Section
                      </span>
                      <div className="grid grid-cols-2 gap-2.5 max-w-md">
                        {(
                          [
                            {
                              value: 'blogs',
                              title: 'Blogs',
                              desc: 'Artikel & kotak recent blogs',
                            },
                            {
                              value: 'research',
                              title: 'Research',
                              desc: 'Catatan riset & eksperimen',
                            },
                          ] as const
                        ).map((opt) => (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => setBlogForm({ ...blogForm, category: opt.value })}
                            className={`px-3.5 py-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                              blogForm.category === opt.value
                                ? 'border-black bg-black text-white'
                                : 'border-neutral-300 bg-white text-neutral-700 hover:border-neutral-400'
                            }`}
                          >
                            <p className="text-xs font-semibold">{opt.title}</p>
                            <p
                              className={`text-[10.5px] mt-0.5 ${
                                blogForm.category === opt.value ? 'text-neutral-300' : 'text-neutral-500'
                              }`}
                            >
                              {opt.desc}
                            </p>
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="blog-title" className="block text-xs font-medium text-neutral-700 mb-1.5">
                          Judul Artikel
                        </label>
                        <input
                          id="blog-title"
                          type="text"
                          required
                          value={blogForm.title}
                          onChange={(e) => {
                            const nextTitle = e.target.value;
                            setBlogForm((prev) => ({
                              ...prev,
                              title: nextTitle,
                              slug: !blogSlugTouched && blogEditIdx < 0 ? slugifyTitle(nextTitle) : prev.slug,
                            }));
                          }}
                          placeholder="Designing Low-Latency Telemetry for ORCA GCS"
                          className="w-full px-3.5 py-2 rounded-lg border border-neutral-300 text-sm focus:outline-none focus:border-black"
                        />
                      </div>
                      <div>
                        <label htmlFor="blog-slug" className="block text-xs font-medium text-neutral-700 mb-1.5">
                          Slug URL
                        </label>
                        <input
                          id="blog-slug"
                          type="text"
                          required
                          value={blogForm.slug}
                          onChange={(e) => {
                            setBlogSlugTouched(true);
                            setBlogForm({ ...blogForm, slug: e.target.value });
                          }}
                          placeholder="designing-low-latency-telemetry"
                          className="w-full px-3.5 py-2 rounded-lg border border-neutral-300 text-sm font-mono focus:outline-none focus:border-black"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                      <div>
                        <label htmlFor="blog-date" className="block text-xs font-medium text-neutral-700 mb-1.5">
                          Tanggal
                        </label>
                        <input
                          id="blog-date"
                          type="date"
                          required
                          value={blogForm.date}
                          onChange={(e) => setBlogForm({ ...blogForm, date: e.target.value })}
                          className="w-full px-3.5 py-2 rounded-lg border border-neutral-300 text-sm font-mono focus:outline-none focus:border-black"
                        />
                      </div>
                      <div>
                        <label htmlFor="blog-tag" className="block text-xs font-medium text-neutral-700 mb-1.5">
                          Tag / Topik
                        </label>
                        <input
                          id="blog-tag"
                          type="text"
                          required
                          value={blogForm.tag}
                          onChange={(e) => setBlogForm({ ...blogForm, tag: e.target.value })}
                          placeholder="robotics"
                          className="w-full px-3.5 py-2 rounded-lg border border-neutral-300 text-sm font-mono focus:outline-none focus:border-black"
                        />
                      </div>
                      <div>
                        <label htmlFor="blog-readtime" className="block text-xs font-medium text-neutral-700 mb-1.5">
                          Estimasi Baca (opsional)
                        </label>
                        <input
                          id="blog-readtime"
                          type="text"
                          value={blogForm.readTime}
                          onChange={(e) => setBlogForm({ ...blogForm, readTime: e.target.value })}
                          placeholder="Otomatis jika kosong"
                          className="w-full px-3.5 py-2 rounded-lg border border-neutral-300 text-sm font-mono focus:outline-none focus:border-black"
                        />
                      </div>
                      <div>
                        <label htmlFor="blog-visible" className="block text-xs font-medium text-neutral-700 mb-1.5">
                          Status
                        </label>
                        <select
                          id="blog-visible"
                          value={blogForm.visible ? 'true' : 'false'}
                          onChange={(e) => setBlogForm({ ...blogForm, visible: e.target.value === 'true' })}
                          className="w-full px-3 py-2 rounded-lg border border-neutral-300 text-sm bg-white focus:outline-none focus:border-black"
                        >
                          <option value="true">Published</option>
                          <option value="false">Hidden (Draft)</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="blog-summary" className="block text-xs font-medium text-neutral-700 mb-1.5">
                        Ringkasan Singkat
                      </label>
                      <input
                        id="blog-summary"
                        type="text"
                        required
                        value={blogForm.summary}
                        onChange={(e) => setBlogForm({ ...blogForm, summary: e.target.value })}
                        placeholder="Ringkasan 1-2 kalimat yang muncul di daftar blog..."
                        className="w-full px-3.5 py-2 rounded-lg border border-neutral-300 text-sm focus:outline-none focus:border-black"
                      />
                    </div>

                    <div>
                      <label htmlFor="blog-content" className="block text-xs font-medium text-neutral-700 mb-1.5">
                        Isi Artikel (pisahkan antar paragraf dengan baris kosong)
                      </label>
                      <textarea
                        id="blog-content"
                        rows={7}
                        required
                        value={blogForm.contentText}
                        onChange={(e) => setBlogForm({ ...blogForm, contentText: e.target.value })}
                        placeholder={'Paragraf pertama...\n\nParagraf kedua...'}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm leading-relaxed focus:outline-none focus:border-black"
                      />
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="submit"
                        className="px-5 py-2 rounded-lg bg-black text-white text-xs font-medium hover:bg-neutral-800 transition-colors cursor-pointer"
                      >
                        {blogEditIdx >= 0 ? 'Update Artikel' : 'Simpan & Terbitkan'}
                      </button>
                      {blogEditIdx >= 0 && (
                        <button
                          type="button"
                          onClick={resetBlogForm}
                          className="px-4 py-2 rounded-lg border border-neutral-300 text-xs text-neutral-600 hover:text-black cursor-pointer"
                        >
                          Batal Edit
                        </button>
                      )}
                    </div>
                  </form>
                </div>

                <div className="bg-white border border-neutral-200 rounded-xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-mono text-xs uppercase tracking-wider text-neutral-500">
                      Daftar Artikel Blog
                    </h3>
                    <span className="font-mono text-[11px] text-neutral-400">Gunakan ↑ ↓ untuk mengatur urutan</span>
                  </div>
                  <ul className="divide-y divide-neutral-100">
                    {(data.blogs ?? []).length === 0 ? (
                      <li className="py-6 text-center text-xs text-neutral-400">Belum ada artikel blog.</li>
                    ) : (
                      (data.blogs ?? []).map((post, idx) => (
                        <li
                          key={`${post.slug}-${idx}`}
                          className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="text-sm font-medium text-black truncate">{post.title}</p>
                              <span
                                className={`px-2 py-0.5 rounded font-mono text-[10px] ${
                                  post.category === 'research'
                                    ? 'bg-sky-50 text-sky-700'
                                    : 'bg-neutral-100 text-neutral-700'
                                }`}
                              >
                                {post.category === 'research' ? 'Research' : 'Blogs'}
                              </span>
                              {post.visible === false ? (
                                <span className="px-2 py-0.5 rounded bg-neutral-100 text-neutral-500 font-mono text-[10px]">
                                  Draft
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-mono text-[10px]">
                                  Published
                                </span>
                              )}
                            </div>
                            <p className="text-xs font-mono text-neutral-500 mt-0.5 truncate">
                              {post.date} · {post.readTime} · #{post.tag}
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => moveBlog(idx, -1)}
                              className="px-2 py-1 rounded border border-neutral-200 text-xs disabled:opacity-30 hover:bg-neutral-100 cursor-pointer"
                            >
                              ↑
                            </button>
                            <button
                              type="button"
                              disabled={idx === (data.blogs ?? []).length - 1}
                              onClick={() => moveBlog(idx, 1)}
                              className="px-2 py-1 rounded border border-neutral-200 text-xs disabled:opacity-30 hover:bg-neutral-100 cursor-pointer"
                            >
                              ↓
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setBlogEditIdx(idx);
                                setBlogSlugTouched(true);
                                setBlogForm({
                                  title: post.title,
                                  slug: post.slug,
                                  date: post.date,
                                  readTime: post.readTime,
                                  tag: post.tag,
                                  category: post.category === 'research' ? 'research' : 'blogs',
                                  summary: post.summary,
                                  contentText: post.content.join('\n\n'),
                                  visible: post.visible !== false,
                                });
                              }}
                              className="px-2.5 py-1 rounded border border-neutral-300 text-xs hover:bg-neutral-100 cursor-pointer"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmState({
                                  title: 'Hapus Artikel Blog?',
                                  description: `Hapus "${post.title}" secara permanen?`,
                                  onConfirm: () => {
                                    const nextBlogs = (data.blogs ?? []).filter((_, i) => i !== idx);
                                    persistData({ ...data, blogs: nextBlogs }, 'Artikel blog dihapus');
                                  },
                                })
                              }
                              className="px-2.5 py-1 rounded border border-red-200 text-red-600 text-xs hover:bg-red-50 cursor-pointer"
                            >
                              Hapus
                            </button>
                          </div>
                        </li>
                      ))
                    )}
                  </ul>
                </div>
              </section>
            )}
          </main>
        </div>
      </div>

      {/* CONFIRMATION MODAL */}
      {confirmState && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-sm w-full p-6 shadow-2xl border border-neutral-200">
            <h3 className="text-sm font-semibold text-black mb-1.5">{confirmState.title}</h3>
            <p className="text-xs text-neutral-600 mb-5 leading-relaxed">{confirmState.description}</p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmState(null)}
                className="px-3.5 py-1.5 rounded-lg border border-neutral-300 text-xs text-neutral-700 hover:bg-neutral-100 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  const fn = confirmState.onConfirm;
                  setConfirmState(null);
                  fn();
                }}
                className="px-3.5 py-1.5 rounded-lg bg-red-600 text-white text-xs font-medium hover:bg-red-700 cursor-pointer"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
