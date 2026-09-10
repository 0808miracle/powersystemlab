/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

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

// Helper to parse inline markdown (bold, code, links) and clean raw LaTeX $ signs and * symbols
function renderInlineFormatted(text) {
  if (!text) return text;

  // Clean raw LaTeX $ signs and LaTeX keywords into clean unicode
  let cleaned = text
    .replace(/\$\$(.*?)\$\$/g, '$1')
    .replace(/\$(.*?)\$/g, '$1')
    .replace(/\\text\{([^}]+)\}/g, '$1')
    .replace(/\\times/g, 'Ã—')
    .replace(/\\ge/g, 'â‰¥')
    .replace(/\\le/g, 'â‰¤')
    .replace(/\\mu/g, 'Âµ')
    .replace(/\\Delta/g, 'Î”')
    .replace(/\\Phi/g, 'Î¦')
    .replace(/\\int/g, 'âˆ«')
    .replace(/\\approx/g, 'â‰ˆ')
    .replace(/\\mathbf\{([^}]+)\}/g, '$1');

  // Split text by markdown patterns: [link](url), **bold**, `code`
  const regex = /(\[.*?\]\(.*?\)|(?:\*\*.*?\*\*)|(?:`.*?`))/g;
  const parts = cleaned.split(regex);

  return parts.map((part, i) => {
    if (!part) return null;

    // Check for link [text](url)
    const linkMatch = part.match(/^\[(.*?)\]\((.*?)\)$/);
    if (linkMatch) {
      const [, linkText, linkUrl] = linkMatch;
      const cleanLinkText = linkText.replace(/\*\*/g, '');
      return (
        <a
          key={i}
          href={linkUrl}
          className="text-[#5B8DEF] font-bold underline hover:text-blue-300 transition-colors"
        >
          {cleanLinkText}
        </a>
      );
    }

    // Check for bold **text**
    if (part.startsWith('**') && part.endsWith('**')) {
      const boldText = part.slice(2, -2);
      return (
        <strong key={i} className="text-white font-extrabold">
          {boldText}
        </strong>
      );
    }

    // Check for code `code`
    if (part.startsWith('`') && part.endsWith('`')) {
      const codeText = part.slice(1, -1);
      return (
        <code key={i} className="px-1.5 py-0.5 mx-0.5 rounded bg-[#181F30] text-amber-300 font-mono text-xs border border-[#2B354F]">
          {codeText}
        </code>
      );
    }

    return part;
  });
}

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
    const text = encodeURIComponent(`âš¡ ${activeArticle.title} on Power Systems Lab:`);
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
                    {renderInlineFormatted(col)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1D2536] text-slate-300">
              {body.map((row, rIdx) => (
                <tr key={rIdx} className="hover:bg-[#141A27] transition-colors">
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="p-3 leading-relaxed">
                      {renderInlineFormatted(cell)}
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
            <span>{renderInlineFormatted(line.replace('### ', ''))}</span>
          </h3>
        );
      } else if (line.startsWith('#### ')) {
        elements.push(
          <h4 key={index} className="text-base sm:text-lg font-bold text-blue-300 mt-6 mb-2">
            {renderInlineFormatted(line.replace('#### ', ''))}
          </h4>
        );
      } else if (line.startsWith('> ')) {
        // Blockquote / Callout
        const calloutText = line.replace('> ', '');
        elements.push(
          <div key={index} className="my-5 p-4 rounded-xl bg-blue-950/40 border-l-4 border-blue-500 text-xs sm:text-sm text-blue-200/90 leading-relaxed shadow-sm">
            {renderInlineFormatted(calloutText)}
          </div>
        );
      } else if (line.startsWith('---')) {
        elements.push(<hr key={index} className="my-8 border-t border-[#1E2538]" />);
      } else if (line.trim().length > 0) {
        elements.push(
          <p key={index} className="text-sm sm:text-base text-slate-300 leading-relaxed my-3">
            {renderInlineFormatted(line)}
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
              title="Share on Twitter"
            >
              <Twitter className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-8">
          {/* Article Header */}
          <div className="space-y-4 pb-8 border-b border-[#1E2538]">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-blue-950 text-blue-300 border border-blue-800 text-xs font-mono font-bold">
                {activeArticle.category}
              </span>
              <span className="text-slate-500 text-xs">â€¢</span>
              <span className="text-slate-400 text-xs font-mono flex items-center gap-1">
                <Clock className="w-3 h-3 text-slate-500" />
                {activeArticle.readTime}
              </span>
              <span className="text-slate-500 text-xs">â€¢</span>
              <span className="text-slate-400 text-xs font-mono">{activeArticle.date}</span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold text-white font-sans tracking-tight leading-tight">
              {activeArticle.title}
            </h1>

            <p className="text-base sm:text-lg text-slate-300 font-sans leading-relaxed">
              {activeArticle.subtitle}
            </p>

            {/* Institutional Technical Source Badge */}
            {activeArticle.source && (
              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 p-3.5 rounded-xl bg-[#121724] border border-[#232B40]">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-blue-950/80 border border-blue-700/60 flex items-center justify-center text-blue-400 shrink-0">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-mono font-bold text-white flex items-center gap-1.5">
                      <span>{activeArticle.source.organization}</span>
                      <span className="px-1.5 py-0.2 text-[9px] font-mono font-bold bg-blue-950 text-blue-300 border border-blue-800 rounded">
                        {activeArticle.source.badge}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono">
                      {activeArticle.source.verifiedBy}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-950/80 border border-emerald-700/60 text-emerald-300 text-[10px] font-mono font-bold shrink-0">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Factual Standard Citation</span>
                </div>
              </div>
            )}
          </div>

          {/* Featured Lab CTA Box */}
          {activeArticle.featuredLab && (
            <div className="my-8 p-4 sm:p-5 rounded-2xl bg-linear-to-r from-blue-950/60 via-[#111726] to-indigo-950/60 border border-blue-500/40 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="text-xs font-mono font-bold text-blue-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
                  Interactive Simulator Lab Available
                </div>
                <div className="text-sm font-bold text-white">
                  {activeArticle.featuredLab.label}
                </div>
                <div className="text-xs text-slate-300">
                  {activeArticle.featuredLab.desc}
                </div>
              </div>

              <a
                href={activeArticle.featuredLab.path}
                className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-2 cursor-pointer shadow-lg shadow-blue-950/50 transition-all shrink-0 active:scale-95"
              >
                <span>Launch Lab</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          )}

          {/* Article Main Body */}
          <div className="prose prose-invert max-w-none">
            {renderFormattedContent(activeArticle.content)}
          </div>

          {/* Normative Standards & International References Card */}
          {activeArticle.references && activeArticle.references.length > 0 && (
            <div className="mt-10 p-5 rounded-2xl bg-[#0B0F19] border border-[#1E2538] space-y-4 shadow-xl">
              <div className="flex items-center justify-between pb-2 border-b border-[#1C2336]">
                <div className="text-xs font-mono font-bold text-blue-400 uppercase tracking-wider flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-blue-400" />
                  <span>Public Technical Standards Citations</span>
                </div>
                <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800 font-bold">
                  Educational Reference
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3">
                {activeArticle.references.map((ref, idx) => (
                  <div key={idx} className="p-3.5 rounded-xl bg-[#121623] border border-[#1E273A] space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-mono font-extrabold text-amber-300 bg-amber-950/60 px-2 py-0.5 rounded border border-amber-800/60">
                        {ref.std}
                      </span>
                      <span className="text-[10.5px] font-mono text-slate-400">
                        {ref.citation}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 font-sans leading-relaxed pt-0.5">
                      {ref.title}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Legal Notice & Trademark Disclaimer */}
          <div className="mt-8 p-4 rounded-xl bg-[#0A0D14] border border-[#1C2436] text-[11px] text-slate-400 leading-relaxed space-y-1">
            <div className="font-mono font-bold text-slate-300 uppercase tracking-wider text-[10px]">
              Legal Notice &amp; Trademark Disclaimer
            </div>
            <p>
              Power Systems Lab is an independent educational engineering platform. Reference to public standards (including IEC, IEEE, NFPA, ANSI, BS, CIGRE) is provided strictly for educational analysis and factual technical citation under fair use provisions. All trademarks, standard designations, and titles belong to their respective copyright owners. Power Systems Lab is not affiliated with, endorsed by, or sponsored by IEC, IEEE, NFPA, or any standards organization.
            </p>
          </div>

          {/* Tags */}
          <div className="mt-8 pt-6 border-t border-[#1E2538] flex flex-wrap items-center gap-2">
            <Tag className="w-4 h-4 text-slate-500 mr-1" />
            {activeArticle.tags.map((tag) => (
              <span key={tag} className="px-2.5 py-1 rounded-lg bg-[#141824] border border-[#232B40] text-xs font-mono text-slate-300">
                {tag}
              </span>
            ))}
          </div>

          {/* Related Labs Bar */}
          {activeArticle.relatedLabs && activeArticle.relatedLabs.length > 0 && (
            <div className="mt-6 p-4 rounded-2xl bg-[#0F131F] border border-[#1E2538] space-y-3">
              <div className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider">
                Related Interactive Protection Labs
              </div>
              <div className="flex flex-wrap gap-2">
                {activeArticle.relatedLabs.map((lab) => (
                  <a
                    key={lab.tab}
                    href={lab.path}
                    className="px-3 py-2 rounded-xl bg-[#181E2E] hover:bg-[#222B42] border border-[#2A354F] text-xs font-mono font-bold text-blue-300 flex items-center gap-1.5 transition-all"
                  >
                    <Zap className="w-3.5 h-3.5 text-blue-400" />
                    <span>{lab.label}</span>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // 2. BLOG LIST OVERVIEW PAGE
  return (
    <div className="w-full min-h-full bg-[#080A0F] text-slate-100 select-none flex flex-col justify-between">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-10 w-full">
        {/* Header Hero Banner */}
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-950/80 border border-blue-800 text-blue-300 text-xs font-mono font-bold">
            <BookOpen className="w-3.5 h-3.5 text-blue-400" />
            <span>IEC &amp; IEEE Technical Standards &amp; Protection Guides</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-white font-sans tracking-tight leading-tight">
            Protection &amp; Power System Engineering Guides
          </h1>

          <p className="text-sm sm:text-base text-slate-300 font-sans leading-relaxed">
            Peer-reviewed technical guides based on IEC 60269, IEC 60898, IEC 60947, IEEE 1584, and NFPA 70E electrical engineering standards.
          </p>
        </div>

        {/* Category Filter Chips */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-10">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-xl font-mono text-xs font-bold transition-all cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-blue-600 text-white shadow-md ring-1 ring-blue-400/50'
                  : 'bg-[#12151E] text-slate-400 hover:text-white border border-[#1E2538] hover:border-slate-600'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Articles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredArticles.map((article) => (
            <motion.article
              key={article.slug}
              whileHover={{ y: -4 }}
              className="bg-[#0D1017] rounded-2xl border border-[#1E2538] hover:border-[#3B82F6]/60 p-5 flex flex-col justify-between shadow-xl transition-all cursor-pointer group"
              onClick={() => handleOpenArticle(article.slug)}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-md bg-blue-950 text-blue-300 border border-blue-900 text-[10.5px] font-mono font-bold">
                    {article.category}
                  </span>
                  <span className="text-[11px] font-mono text-slate-400 flex items-center gap-1">
                    <Clock className="w-3 h-3 text-slate-500" />
                    {article.readTime}
                  </span>
                </div>

                <h2 className="text-lg font-bold text-white group-hover:text-blue-300 transition-colors font-sans leading-snug line-clamp-2">
                  {article.title}
                </h2>

                <p className="text-xs text-slate-300 font-sans leading-relaxed line-clamp-3">
                  {article.subtitle}
                </p>
              </div>

              <div className="pt-5 mt-5 border-t border-[#1E2538] flex items-center justify-between text-xs font-mono">
                <span className="text-[10px] text-amber-300 bg-amber-950/60 px-2 py-0.5 rounded border border-amber-800/60 font-bold truncate max-w-[170px]">
                  {article.source?.badge || article.date}
                </span>
                <span className="text-blue-400 font-bold flex items-center gap-1 group-hover:translate-x-1 transition-transform shrink-0">
                  <span>Read Guide</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </motion.article>
          ))}
        </div>
      </div>

      <Footer />
    </div>
  );
}

