import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Layers, 
  Zap, 
  Share2, 
  Check, 
  ArrowRight, 
  Copy, 
  Sliders, 
  ShieldCheck, 
  Cpu, 
  Flame, 
  ExternalLink, 
  Search, 
  Sparkles, 
  CheckCircle2, 
  Info,
  ChevronDown,
  ChevronUp,
  FileCode,
  Shield,
  Download,
  Terminal,
  Activity,
  AlertCircle
} from 'lucide-react';
import TEMPLATES_DATA from '../../data/templates.json';
import { useSelectivityStore } from '../../store/useSelectivityStore.js';
import { useLabStore } from '../../store/useLabStore.js';
import Footer from '../layout/Footer.jsx';

export default function TemplatesPage({ onSelectLab, onBackHome }) {
  const loadTemplate = useSelectivityStore((s) => s.loadTemplate);
  const setMobileNavTab = useLabStore((s) => s.setMobileNavTab);

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedSldId, setExpandedSldId] = useState('2bhk-house-db');
  const [copiedId, setCopiedId] = useState(null);
  const [copiedJsonId, setCopiedJsonId] = useState(null);
  const [activeTabByTemplate, setActiveTabByTemplate] = useState({});

  const categories = ['All', 'Residential', 'Industrial', 'Renewable', 'Critical Infrastructure'];

  const filteredTemplates = TEMPLATES_DATA.filter((tmpl) => {
    const matchesCategory = selectedCategory === 'All' || tmpl.category.toLowerCase() === selectedCategory.toLowerCase() || (selectedCategory === 'Critical Infrastructure' && tmpl.category === 'Critical Infrastructure');
    const matchesSearch = 
      tmpl.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tmpl.subtitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tmpl.standard.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tmpl.targetAudience.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleLoadInLab = (template) => {
    loadTemplate(template);
    if (onSelectLab) {
      onSelectLab('selectivity_lab');
    } else {
      setMobileNavTab('selectivity_lab');
      window.history.pushState(null, '', '/lab/selectivity');
    }
  };

  const getWhatsAppShareUrl = (template) => {
    const baseUrl = window.location.origin;
    const templateLink = `${baseUrl}/lab/selectivity?template=${template.id}`;
    
    const message = 
`⚡ *${template.title}*
📐 *Standard:* ${template.standard}
🏢 *Application:* ${template.subtitle}

🔌 *Main Incomer:* ${template.specs.mainIncomer}
🛡️ *Protection:* ${template.specs.rcdProtection || template.specs.subFeeders || template.specs.acdbPanel || template.specs.upsDistribution || 'Coordinated series grading'}
🎯 *Selectivity:* ${template.specs.discrimination || template.specs.selectivityGuarantee || 'IEC 60947-2 Verified'}

📊 *Test & Simulate Fault Injection Live on Power Sim Web:*
👉 ${templateLink}`;

    return `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`;
  };

  const handleCopySpec = (template) => {
    const baseUrl = window.location.origin;
    const text = `⚡ ${template.title}\nStandard: ${template.standard}\nIncomer: ${template.specs.mainIncomer}\nLive Simulation: ${baseUrl}/lab/selectivity?template=${template.id}`;
    navigator.clipboard.writeText(text);
    setCopiedId(template.id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const handleCopyJson = (template) => {
    navigator.clipboard.writeText(JSON.stringify(template, null, 2));
    setCopiedJsonId(template.id);
    setTimeout(() => setCopiedJsonId(null), 2500);
  };

  const getActiveTab = (tmplId) => activeTabByTemplate[tmplId] || 'circuits';
  const setActiveTab = (tmplId, tab) => {
    setActiveTabByTemplate((prev) => ({ ...prev, [tmplId]: tab }));
  };

  return (
    <div className="min-h-full bg-[#080A0F] text-slate-100 p-3 sm:p-6 lg:p-8 space-y-6 sm:space-y-8 max-w-7xl mx-auto overflow-y-auto">
      
      {/* Top Breadcrumb & Page Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#1E2538]">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
            <button 
              onClick={onBackHome || (() => {
                setMobileNavTab('home');
                window.history.pushState(null, '', '/');
              })} 
              className="hover:text-white transition-colors cursor-pointer"
            >
              Power Sim
            </button>
            <span>/</span>
            <span className="text-[#5B8DEF] font-bold">SLD Templates</span>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-purple-950/60 shrink-0">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl lg:text-3xl font-black text-white tracking-tight">
                Pre-Built Electrical SLD Templates
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                Contractor-ready Single-Line Diagrams with calibrated discrimination settings. Load into Selectivity Lab, inject faults, or share on WhatsApp.
              </p>
            </div>
          </div>
        </div>

        {/* Quick WhatsApp Action Tip */}
        <div className="flex items-center gap-2 sm:gap-3 bg-[#12151E] p-3 rounded-2xl border border-[#2B354F] shrink-0">
          <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shrink-0">
            <Share2 className="w-4 h-4" />
          </div>
          <div className="text-[11px] leading-tight">
            <span className="text-slate-200 font-bold block">Contractor WhatsApp Share</span>
            <span className="text-slate-400">Tap WhatsApp button on any SLD to share specs &amp; link</span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        {/* Category Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer min-h-[40px] flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-[#5B8DEF] text-white shadow-lg shadow-blue-900/40'
                    : 'bg-[#12151E] text-slate-400 hover:text-white border border-[#1E2538] hover:border-slate-600'
                }`}
              >
                <span>{cat}</span>
                {cat === 'All' && (
                  <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-black/40 text-slate-200">
                    {TEMPLATES_DATA.length}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Search Input */}
        <div className="relative min-w-[240px] sm:min-w-[280px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search SLD templates (e.g. 2BHK, ACB, Solar)..."
            className="w-full bg-[#12151E] border border-[#1E2538] rounded-xl pl-9 pr-4 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-[#5B8DEF] transition-colors"
          />
        </div>
      </div>

      {/* Template Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredTemplates.map((template) => {
          const isExpanded = expandedSldId === template.id;
          const activeTab = getActiveTab(template.id);
          const isCopied = copiedId === template.id;
          const isJsonCopied = copiedJsonId === template.id;

          return (
            <motion.div
              key={template.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className={`bg-[#0d1017] rounded-2xl border transition-all duration-300 overflow-hidden flex flex-col shadow-xl ${
                isExpanded ? 'border-purple-500/60 ring-1 ring-purple-500/30' : 'border-[#1E2538] hover:border-[#2B354F]'
              }`}
            >
              {/* Card Header */}
              <div className="p-4 sm:p-5 border-b border-[#1E2538] bg-gradient-to-r from-[#111420] to-[#0d1017] space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`text-[10px] font-mono font-extrabold px-2 py-0.5 rounded-lg border ${template.badgeColor}`}>
                        {template.badge}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400 bg-[#171B2A] px-2 py-0.5 rounded-lg border border-[#232B40]">
                        {template.standard}
                      </span>
                    </div>

                    <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
                      {template.title}
                    </h3>
                    <p className="text-xs text-slate-400 font-sans leading-relaxed">
                      {template.subtitle}
                    </p>
                  </div>

                  <div className={`w-10 h-10 rounded-2xl bg-gradient-to-tr ${template.color} flex items-center justify-center text-white shrink-0 shadow-md`}>
                    <Zap className="w-5 h-5" />
                  </div>
                </div>

                {/* Plain English Description */}
                <p className="text-xs text-slate-300 leading-relaxed bg-[#080A0F] p-3 rounded-xl border border-[#1E2538]">
                  {template.description}
                </p>

                {/* Specs Grid */}
                <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                  <div className="p-2.5 rounded-xl bg-[#12151E] border border-[#1E2538] space-y-0.5">
                    <span className="text-[10px] text-slate-400 block uppercase">Main Incomer</span>
                    <span className="text-white font-bold text-[11px] line-clamp-1">{template.specs.mainIncomer}</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#12151E] border border-[#1E2538] space-y-0.5">
                    <span className="text-[10px] text-slate-400 block uppercase">Voltage / System</span>
                    <span className="text-amber-300 font-bold text-[11px] line-clamp-1">{template.specs.systemVoltage}</span>
                  </div>
                </div>
              </div>

              {/* SLD Architecture Visual Flow */}
              <div className="p-4 bg-[#090C14] border-b border-[#1E2538] space-y-2">
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                  <span className="flex items-center gap-1.5 text-slate-300 font-bold uppercase tracking-wider text-[10px]">
                    <Activity className="w-3.5 h-3.5 text-purple-400" />
                    Protection Hierarchy Flow
                  </span>
                  <span className="text-emerald-400 font-bold">100% Discrimination</span>
                </div>

                {/* Interactive Series Nodes Flow Diagram */}
                <div className="p-3 rounded-xl bg-[#101420] border border-[#1E2538] flex items-center justify-between overflow-x-auto gap-2 scrollbar-none">
                  {template.protectionHierarchy.map((step, idx) => (
                    <React.Fragment key={idx}>
                      <div className="flex flex-col items-center text-center shrink-0 min-w-[70px] sm:min-w-[85px]">
                        <div className="w-6 h-6 rounded-lg bg-[#192135] border border-[#2B354F] flex items-center justify-center text-[10px] font-mono font-bold text-slate-300 mb-1">
                          L{idx + 1}
                        </div>
                        <span className="text-[9px] font-mono text-slate-400 uppercase tracking-tighter block">{step.level}</span>
                        <span className="text-[10px] font-bold text-slate-200 truncate max-w-[85px]" title={step.device}>
                          {step.device.split(' ')[0]} {step.device.split(' ')[1] || ''}
                        </span>
                      </div>
                      {idx < template.protectionHierarchy.length - 1 && (
                        <div className="text-slate-600 shrink-0">
                          <ArrowRight className="w-3.5 h-3.5 text-purple-400/80" />
                        </div>
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </div>

              {/* Middle Tabs: Circuit Schedule vs Hierarchy vs Simulation Notes */}
              <div className="p-4 flex-1 flex flex-col space-y-3">
                <div className="flex items-center gap-1.5 border-b border-[#1E2538] pb-2">
                  <button
                    type="button"
                    onClick={() => setActiveTab(template.id, 'circuits')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold font-mono transition-all cursor-pointer ${
                      activeTab === 'circuits'
                        ? 'bg-purple-900/60 text-purple-200 border border-purple-700/60'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Circuit Schedule ({template.circuitSchedule.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab(template.id, 'notes')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold font-mono transition-all cursor-pointer ${
                      activeTab === 'notes'
                        ? 'bg-purple-900/60 text-purple-200 border border-purple-700/60'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Fault &amp; Selectivity Notes
                  </button>
                </div>

                {/* Tab 1: Circuit Schedule Table */}
                {activeTab === 'circuits' && (
                  <div className="space-y-1.5 flex-1 max-h-[160px] overflow-y-auto pr-1">
                    {template.circuitSchedule.map((c, idx) => (
                      <div 
                        key={idx}
                        className="p-2 rounded-xl bg-[#12151E] border border-[#1E2538] flex items-center justify-between text-xs font-mono"
                      >
                        <div className="flex items-center gap-2 overflow-hidden">
                          <span className="w-6 h-6 rounded-md bg-[#192033] text-[10px] font-bold text-blue-400 flex items-center justify-center shrink-0">
                            {c.circuit}
                          </span>
                          <div className="overflow-hidden">
                            <span className="text-white font-semibold text-[11px] truncate block">
                              {c.name}
                            </span>
                            <span className="text-[10px] text-slate-400 block truncate">
                              {c.device} • {c.wireSize}
                            </span>
                          </div>
                        </div>

                        <div className="text-right shrink-0 ml-2">
                          <span className="text-amber-300 font-bold text-[11px] block">{c.loadA} A</span>
                          <span className="text-[9px] text-slate-500 block uppercase">{c.type}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Tab 2: Fault & Selectivity Notes */}
                {activeTab === 'notes' && (
                  <div className="p-3 rounded-xl bg-[#121624] border border-purple-500/30 text-xs text-slate-300 space-y-2 flex-1">
                    <div className="flex items-center gap-2 text-purple-300 font-bold text-xs uppercase font-mono">
                      <Sparkles className="w-4 h-4" />
                      <span>Simulated Fault Condition</span>
                    </div>
                    <p className="text-[11px] leading-relaxed text-slate-300">
                      {template.labConfig.notes}
                    </p>
                    <div className="pt-2 border-t border-[#1E2538] flex items-center justify-between text-[10px] font-mono text-slate-400">
                      <span>Test Current: <strong className="text-amber-400">{template.labConfig.faultCurrentA} A</strong></span>
                      <span>Target: <strong className="text-blue-400">{template.labConfig.faultLocation}</strong></span>
                    </div>
                  </div>
                )}
              </div>

              {/* Card Footer: WhatsApp Share & Load in Selectivity Lab */}
              <div className="p-4 border-t border-[#1E2538] bg-[#0c0e15] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
                {/* Secondary Action: WhatsApp & Copy */}
                <div className="flex items-center gap-2">
                  <a
                    href={getWhatsAppShareUrl(template)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs cursor-pointer transition-all shadow-md shadow-emerald-950/60 min-h-[44px]"
                    title="Share this SLD design directly on WhatsApp"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => handleCopySpec(template)}
                    className="px-3 py-2 rounded-xl bg-[#171B28] hover:bg-[#202638] text-slate-300 hover:text-white border border-[#252E44] text-xs font-mono flex items-center justify-center gap-1.5 transition-all cursor-pointer min-h-[44px]"
                    title="Copy specification text summary"
                  >
                    {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{isCopied ? 'Copied' : 'Spec'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCopyJson(template)}
                    className="px-3 py-2 rounded-xl bg-[#171B28] hover:bg-[#202638] text-slate-300 hover:text-white border border-[#252E44] text-xs font-mono flex items-center justify-center gap-1.5 transition-all cursor-pointer min-h-[44px]"
                    title="Copy complete JSON for CAD / Lab import"
                  >
                    {isJsonCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <FileCode className="w-3.5 h-3.5" />}
                    <span>JSON</span>
                  </button>
                </div>

                {/* Primary Action: Load in Selectivity Lab */}
                <button
                  type="button"
                  onClick={() => handleLoadInLab(template)}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-700 hover:from-purple-500 hover:to-purple-600 active:scale-95 text-white font-bold text-xs cursor-pointer transition-all shadow-lg shadow-purple-950/70 ring-1 ring-purple-400/40 min-h-[44px]"
                >
                  <Zap className="w-4 h-4 text-yellow-300 fill-yellow-300" />
                  <span>Load in Selectivity Lab</span>
                  <ArrowRight className="w-4 h-4 ml-0.5" />
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Contractor Engineering Guidelines Banner */}
      <div className="p-4 sm:p-6 rounded-2xl bg-gradient-to-r from-[#101422] to-[#12151E] border border-[#232B40] space-y-3">
        <div className="flex items-center gap-2.5 text-slate-200">
          <Shield className="w-5 h-5 text-[#5B8DEF]" />
          <h4 className="text-sm font-bold uppercase tracking-wider font-mono">
            How Contractors &amp; Engineers Use These SLDs
          </h4>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-slate-400 leading-relaxed font-sans">
          <div className="p-3 rounded-xl bg-[#080A0F] border border-[#1E2538] space-y-1">
            <span className="text-white font-bold block">1. Instant Load into Virtual Lab</span>
            <p>One tap loads the exact breaker curves (Fuse, MCCB, MCB, ACB) directly into the interactive physics canvas.</p>
          </div>
          <div className="p-3 rounded-xl bg-[#080A0F] border border-[#1E2538] space-y-1">
            <span className="text-white font-bold block">2. Inject Prospective Fault Currents</span>
            <p>Inject short circuits at the load, branch, or sub-panel to verify that only the downstream breaker trips (zero nuisance tripping).</p>
          </div>
          <div className="p-3 rounded-xl bg-[#080A0F] border border-[#1E2538] space-y-1">
            <span className="text-white font-bold block">3. One-Click WhatsApp Sharing</span>
            <p>Share formatted single-line diagrams, ratings, and live simulator links directly with clients and site electricians on WhatsApp.</p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <Footer />
    </div>
  );
}
