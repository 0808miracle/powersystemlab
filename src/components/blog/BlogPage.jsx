import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  BookOpen, 
  Clock, 
  ArrowLeft, 
  ArrowRight, 
  Share2, 
  CheckCircle2, 
  ExternalLink, 
  Zap, 
  Sparkles, 
  Tag, 
  Layers, 
  ShieldCheck, 
  Cpu, 
  Sliders, 
  Flame, 
  Copy, 
  Check,
  Linkedin,
  Twitter,
  ChevronRight,
  MessageSquare
} from 'lucide-react';
import { BLOG_ARTICLES } from '../../data/blogArticles.js';
import Footer from '../layout/Footer.jsx';

export default function BlogPage({ initialSlug = null, onSelectLab, onSelectArticle }) {
  const [selectedSlug, setSelectedSlug] = useState(initialSlug);
  const [copied, setCopied] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('ALL');

  useEffect(() => {
    if (initialSlug) {
      setSelectedSlug(initialSlug);
    }
  }, [initialSlug]);

  const activeArticle = BLOG_ARTICLES.find((a) => a.slug === selectedSlug);

  const categories = ['ALL', ...new Set(BLOG_ARTICLES.map((a) => a.category))];
  const filteredArticles = selectedCategory === 'ALL'
    ? BLOG_ARTICLES
    : BLOG_ARTICLES.filter((a) => a.category === selectedCategory);

  const handleOpenArticle = (slug) => {
    setSelectedSlug(slug);
    window.history.pushState(null, '', `/blog/${slug}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (onSelectArticle) onSelectArticle(slug);
  };

  const handleBackToBlog = () => {
    setSelectedSlug(null);
    window.history.pushState(null, '', '/blog');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (onSelectArticle) onSelectArticle(null);
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = async () => {
    if (!activeArticle) return;
    const shareData = {
      title: `${activeArticle.title} - Power Systems Lab`,
      text: activeArticle.subtitle,
      url: window.location.href
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (e) {}
    } else {
      handleCopyLink();
    }
  };

  const handleLinkedInShare = () => {
    const url = encodeURIComponent(window.location.href);
    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${url}`, '_blank', 'noopener,noreferrer');
  };

  const handleTwitterShare = () => {
    if (!activeArticle) return;
    const text = encodeURIComponent(`⚡ ${activeArticle.title} on Power Systems Lab:`);
    const url = encodeURIComponent(window.location.href);
    window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`, '_blank', 'noopener,noreferrer');
  };

  // Helper to render markdown content with styled headers, tables, callouts, and code blocks
  const renderFormattedContent = (content) => {
    const lines = content.trim().split('\n');
    const elements = [];
    let inTable = false;
    let tableRows = [];
    let inCode = false;
    let codeContent = [];

    const flushTable = (key) => {
      if (tableRows.length === 0) return;
      const header = tableRows[0];
      const body = tableRows.slice(2); // Skip separator row
      elements.push(
        <div key={`table-${key}`} className="my-6 overflow-x-auto rounded-xl border border-[#2A344A] bg-[#0E121B] shadow-lg">
          <table className="w-full text-left text-xs sm:text-sm font-mono border-collapse">
            <thead>
              <tr className="bg-[#161D2B] border-b border-[#2A344A] text-blue-300 font-bold">
                {header.map((col, idx) => (
                  <th key={idx} className="p-3 whitespace-nowrap">
                    {col.replace(/\*\*/g, '').trim()}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1D2536] text-slate-300">
              {body.map((row, rIdx) => (
                <tr key={rIdx} className="hover:bg-[#141A27] transition-colors">
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="p-3 leading-relaxed">
                      {cell.replace(/\*\*/g, '').trim()}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      tableRows = [];
      inTable = false;
    };

    const flushCode = (key) => {
      if (codeContent.length === 0) return;
      elements.push(
        <div key={`code-${key}`} className="my-6 p-4 rounded-xl bg-[#080B11] border border-[#252E42] font-mono text-xs text-amber-300/90 overflow-x-auto whitespace-pre leading-relaxed shadow-inner">
          {codeContent.join('\n')}
        </div>
      );
      codeContent = [];
      inCode = false;
    };

    lines.forEach((line, index) => {
      // Code block handling
      if (line.startsWith('```')) {
        if (inCode) {
          flushCode(index);
        } else {
          if (inTable) flushTable(index);
          inCode = true;
        }
        return;
      }
      if (inCode) {
        codeContent.push(line);
        return;
      }

      // Table handling
      if (line.trim().startsWith('|') && line.trim().endsWith('|')) {
        const columns = line
          .split('|')
          .slice(1, -1)
          .map((c) => c.trim());
        tableRows.push(columns);
        inTable = true;
        return;
      } else if (inTable) {
        flushTable(index);
      }

      // Headings
      if (line.startsWith('### ')) {
        elements.push(
          <h3 key={index} className="text-lg sm:text-xl font-black text-white mt-8 mb-3 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-500" />
            <span>{line.replace('### ', '')}</span>
          </h3>
        );
      } else if (line.startsWith('#### ')) {
        elements.push(
          <h4 key={index} className="text-base sm:text-lg font-bold text-blue-300 mt-6 mb-2">
            {line.replace('#### ', '')}
          </h4>
        );
      } else if (line.startsWith('> ')) {
        // Blockquote / Callout
        const calloutText = line.replace('> ', '');
        elements.push(
          <div key={index} className="my-5 p-4 rounded-xl bg-blue-950/40 border-l-4 border-blue-500 text-xs sm:text-sm text-blue-200/90 leading-relaxed shadow-sm">
            {calloutText}
          </div>
        );
      } else if (line.startsWith('---')) {
        elements.push(<hr key={index} className="my-8 border-t border-[#1E2538]" />);
      } else if (line.trim().length > 0) {
        elements.push(
          <p key={index} className="text-sm sm:text-base text-slate-300 leading-relaxed my-3">
            {line}
          </p>
        );
      }
    });

    if (inTable) flushTable('end');
    if (inCode) flushCode('end');

    return elements;
  };

  // 1. SINGLE ARTICLE VIEW
  if (activeArticle) {
    return (
      <div className="w-full min-h-full bg-[#0B0D14] text-slate-100 pb-20">
        {/* Top Breadcrumb Header */}
        <div className="sticky top-0 z-20 bg-[#0B0D14]/90 backdrop-blur-md border-b border-[#1E2538] px-4 sm:px-8 py-3.5 flex items-center justify-between">
          <button
            type="button"
            onClick={handleBackToBlog}
            className="flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-white transition-colors cursor-pointer group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform text-blue-400" />
            <span>Back to Engineering Articles</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleShare}
              className="px-3 py-1.5 rounded-lg bg-[#161D2B] hover:bg-[#20293D] text-xs font-bold text-blue-300 border border-blue-900/60 flex items-center gap-1.5 cursor-pointer transition-all"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Share</span>
            </button>
            <button
              type="button"
              onClick={handleLinkedInShare}
              className="p-1.5 rounded-lg bg-[#161D2B] hover:bg-[#0A66C2] text-slate-300 hover:text-white border border-[#252E42] cursor-pointer transition-all"
              title="Share on LinkedIn"
            >
              <Linkedin className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleTwitterShare}
              className="p-1.5 rounded-lg bg-[#161D2B] hover:bg-[#1DA1F2] text-slate-300 hover:text-white border border-[#252E42] cursor-pointer transition-all"
              title="Share on X"
            >
              <Twitter className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleCopyLink}
              className="p-1.5 rounded-lg bg-[#161D2B] hover:bg-[#20293D] text-slate-300 hover:text-white border border-[#252E42] cursor-pointer transition-all"
              title="Copy Link"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Article Body Container */}
        <article className="max-w-4xl mx-auto px-4 sm:px-6 pt-8">
          {/* Metadata badges */}
          <div className="flex flex-wrap items-center gap-2.5 mb-4">
            <span className="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-blue-950/80 text-blue-400 border border-blue-800/60">
              {activeArticle.category}
            </span>
            <span className="text-xs font-mono text-slate-400 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-slate-500" />
              <span>{activeArticle.readTime}</span>
            </span>
            <span className="text-xs font-mono text-slate-500">•</span>
            <span className="text-xs font-mono text-slate-400">{activeArticle.date}</span>
          </div>

          {/* Headline */}
          <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight leading-tight mb-4">
            {activeArticle.title}
          </h1>

          {/* Subtitle */}
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed mb-6 font-medium">
            {activeArticle.subtitle}
          </p>

          {/* Author Card */}
          <div className="flex items-center gap-3 p-3.5 rounded-xl bg-[#121622] border border-[#1E2538] mb-8">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center font-bold text-white text-sm shadow-md">
              {activeArticle.author.avatar}
            </div>
            <div>
              <div className="text-xs sm:text-sm font-bold text-white flex items-center gap-1.5">
                <span>{activeArticle.author.name}</span>
                <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/60 border border-emerald-800/50 px-1.5 py-0.2 rounded">
                  Peer Reviewed
                </span>
              </div>
              <p className="text-[11px] text-slate-400">{activeArticle.author.role}</p>
            </div>
          </div>

          {/* FEATURED INTERACTIVE LAB CTA BANNER (TOP) */}
          {activeArticle.featuredLab && (
            <div className="my-6 p-5 rounded-2xl bg-gradient-to-r from-[#141C30] via-[#101726] to-[#141C30] border border-blue-500/30 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-blue-600/20 border border-blue-500/40 flex items-center justify-center text-blue-400 shrink-0">
                  <Zap className="w-5 h-5 text-blue-300 animate-pulse" />
                </div>
                <div>
                  <div className="text-xs font-mono font-bold text-blue-400 uppercase tracking-wider flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Interactive Engineering Simulator</span>
                  </div>
                  <h4 className="text-sm sm:text-base font-bold text-white mt-0.5">
                    {activeArticle.featuredLab.label}
                  </h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {activeArticle.featuredLab.desc}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onSelectLab && onSelectLab(activeArticle.featuredLab.tab)}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-bold font-mono flex items-center gap-2 shadow-lg shadow-blue-900/40 cursor-pointer shrink-0 transition-all active:scale-95"
              >
                <span>Launch Virtual Lab</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Formatted Markdown Content */}
          <div className="prose prose-invert max-w-none text-slate-300">
            {renderFormattedContent(activeArticle.content)}
          </div>

          {/* Tags */}
          <div className="mt-10 pt-6 border-t border-[#1E2538] flex flex-wrap items-center gap-2">
            <span className="text-xs font-mono text-slate-400 mr-2 flex items-center gap-1">
              <Tag className="w-3.5 h-3.5" />
              <span>Tags:</span>
            </span>
            {activeArticle.tags.map((tag) => (
              <span key={tag} className="text-[11px] font-mono px-2.5 py-1 rounded-lg bg-[#141824] text-slate-300 border border-[#202738]">
                #{tag}
              </span>
            ))}
          </div>

          {/* BOTTOM INTERACTIVE LAB CTA & NEXT ARTICLES */}
          <div className="mt-10 p-6 rounded-2xl bg-[#0E121B] border border-[#1E2538] shadow-2xl">
            <h3 className="text-base font-bold text-white mb-2 flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-400" />
              <span>Test This Theory Live in Power Systems Lab</span>
            </h3>
            <p className="text-xs text-slate-400 mb-4 leading-relaxed">
              Don't rely on static textbook equations. Simulate real circuit transients, adjust breaker dials, and inspect sub-cycle oscilloscope waveforms in our browser-based laboratory.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {activeArticle.relatedLabs.map((lab) => (
                <button
                  key={lab.tab}
                  type="button"
                  onClick={() => onSelectLab && onSelectLab(lab.tab)}
                  className="p-3.5 rounded-xl bg-[#141A27] hover:bg-[#1A2234] border border-[#252E42] hover:border-blue-500/50 flex items-center justify-between text-left cursor-pointer transition-all group"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-blue-950 flex items-center justify-center text-blue-400 font-bold text-xs">
                      ⚡
                    </div>
                    <span className="text-xs font-bold text-white group-hover:text-blue-300 transition-colors">
                      {lab.label}
                    </span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-500 group-hover:translate-x-1 group-hover:text-blue-400 transition-all" />
                </button>
              ))}
            </div>
          </div>
        </article>
      </div>
    );
  }

  // 2. BLOG INDEX / LIST VIEW
  return (
    <div className="w-full min-h-full bg-[#0B0D14] text-slate-100 px-4 sm:px-8 py-10 max-w-6xl mx-auto">
      {/* Header Banner */}
      <div className="mb-10 text-center sm:text-left">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-950/80 border border-blue-800/60 text-blue-400 text-xs font-mono font-bold mb-3">
          <BookOpen className="w-3.5 h-3.5" />
          <span>Electrical Protection Engineering Library</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight mb-3">
          Protection &amp; Selectivity Guides
        </h1>
        <p className="text-sm sm:text-base text-slate-400 max-w-3xl leading-relaxed">
          Deep-dive technical guides on low-voltage protective devices, IEC/IEEE standards, time-current curve coordination, arc flash hazards, and transformer protection.
        </p>
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 scrollbar-none">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-mono font-bold whitespace-nowrap cursor-pointer transition-all ${
              selectedCategory === cat
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/40'
                : 'bg-[#121622] text-slate-400 hover:text-white hover:bg-[#1A2030] border border-[#1E2538]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Article Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredArticles.map((article, idx) => (
          <motion.div
            key={article.slug}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            onClick={() => handleOpenArticle(article.slug)}
            className="group flex flex-col justify-between p-6 rounded-2xl bg-[#10131D] hover:bg-[#141926] border border-[#1E2538] hover:border-blue-500/50 shadow-xl transition-all cursor-pointer hover:-translate-y-1"
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-md bg-blue-950/80 text-blue-400 border border-blue-800/50">
                  {article.category}
                </span>
                <span className="text-xs font-mono text-slate-400 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-slate-500" />
                  <span>{article.readTime}</span>
                </span>
              </div>

              <h2 className="text-lg sm:text-xl font-bold text-white group-hover:text-blue-300 transition-colors leading-snug mb-2.5">
                {article.title}
              </h2>

              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed mb-4 line-clamp-3">
                {article.subtitle}
              </p>
            </div>

            <div>
              {/* Featured Lab Badge */}
              {article.featuredLab && (
                <div className="mb-4 p-2.5 rounded-xl bg-[#0B0E17] border border-[#1B2233] flex items-center justify-between text-xs font-mono text-slate-300">
                  <span className="flex items-center gap-1.5 text-emerald-400 font-bold">
                    <Zap className="w-3.5 h-3.5" />
                    <span>Includes Live Simulator</span>
                  </span>
                  <span className="text-slate-500 text-[11px] hidden sm:inline">IEC / IEEE</span>
                </div>
              )}

              <div className="flex items-center justify-between pt-4 border-t border-[#1C2335]">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-blue-600 flex items-center justify-center text-white text-[10px] font-bold">
                    {article.author.avatar}
                  </div>
                  <span className="text-xs text-slate-300 font-medium">{article.author.name}</span>
                </div>

                <div className="flex items-center gap-1 text-xs font-bold text-blue-400 group-hover:translate-x-1 transition-transform">
                  <span>Read Guide</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Footer */}
      <Footer />
    </div>
  );
}
