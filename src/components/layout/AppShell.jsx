import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useLabStore } from '../../store/useLabStore.js';
import { useMcbStore } from '../../store/useMcbStore.js';
import { useMccbStore } from '../../store/useMccbStore.js';
import { useAcbStore } from '../../store/useAcbStore.js';
import { useRelayStore } from '../../store/useRelayStore.js';
import { useCableStore } from '../../store/useCableStore.js';
import { useRcdStore } from '../../store/useRcdStore.js';
import { useSelectivityStore } from '../../store/useSelectivityStore.js';
import { useLoadflowStore } from '../../store/useLoadflowStore.js';
import HomePage from '../home/HomePage.jsx';
import LeftPanel from '../panels/LeftPanel.jsx';
import RightPanel from '../panels/RightPanel.jsx';
import PowerCanvas from '../canvas/PowerCanvas.jsx';
import McbLeftPanel from '../panels/McbLeftPanel.jsx';
import McbRightPanel from '../panels/McbRightPanel.jsx';
import McbPowerCanvas from '../canvas/McbPowerCanvas.jsx';
import MccbLeftPanel from '../panels/MccbLeftPanel.jsx';
import MccbRightPanel from '../panels/MccbRightPanel.jsx';
import MccbPowerCanvas from '../canvas/MccbPowerCanvas.jsx';
import AcbLeftPanel from '../panels/AcbLeftPanel.jsx';
import AcbRightPanel from '../panels/AcbRightPanel.jsx';
import AcbPowerCanvas from '../canvas/AcbPowerCanvas.jsx';
import RelayLeftPanel from '../panels/RelayLeftPanel.jsx';
import RelayRightPanel from '../panels/RelayRightPanel.jsx';
import RelayPowerCanvas from '../canvas/RelayPowerCanvas.jsx';
import CableLeftPanel from '../panels/CableLeftPanel.jsx';
import CableRightPanel from '../panels/CableRightPanel.jsx';
import CablePowerCanvas from '../canvas/CablePowerCanvas.jsx';
import RcdLeftPanel from '../panels/RcdLeftPanel.jsx';
import RcdRightPanel from '../panels/RcdRightPanel.jsx';
import RcdPowerCanvas from '../canvas/RcdPowerCanvas.jsx';
import SelectivityLeftPanel from '../panels/SelectivityLeftPanel.jsx';
import SelectivityRightPanel from '../panels/SelectivityRightPanel.jsx';
import SelectivityCanvas from '../canvas/SelectivityCanvas.jsx';
import LoadflowLeftPanel from '../panels/LoadflowLeftPanel.jsx';
import LoadflowRightPanel from '../panels/LoadflowRightPanel.jsx';
import LoadflowCanvas from '../canvas/LoadflowCanvas.jsx';
import ShortCircuitLeftPanel from '../panels/ShortCircuitLeftPanel.jsx';
import ShortCircuitRightPanel from '../panels/ShortCircuitRightPanel.jsx';
import ShortCircuitCanvas from '../canvas/ShortCircuitCanvas.jsx';
import MotorLeftPanel from '../panels/MotorLeftPanel.jsx';
import MotorRightPanel from '../panels/MotorRightPanel.jsx';
import MotorCanvas from '../canvas/MotorCanvas.jsx';
import { useMotorStore } from '../../store/useMotorStore.js';
import TransformerLeftPanel from '../panels/TransformerLeftPanel.jsx';
import TransformerRightPanel from '../panels/TransformerRightPanel.jsx';
import TransformerCanvas from '../canvas/TransformerCanvas.jsx';
import { useTransformerStore } from '../../store/useTransformerStore.js';
import ArcFlashLeftPanel from '../panels/ArcFlashLeftPanel.jsx';
import ArcFlashRightPanel from '../panels/ArcFlashRightPanel.jsx';
import ArcFlashCanvas from '../canvas/ArcFlashCanvas.jsx';
import { useArcFlashStore } from '../../store/useArcFlashStore.js';
import BottomSheet from '../ui/BottomSheet.jsx';
import MobileDrawer from './MobileDrawer.jsx';
import TourGuide from '../ui/TourGuide.jsx';
import ShareModal from '../ui/ShareModal.jsx';
import QuizDrawer from '../quiz/QuizDrawer.jsx';
import CertificatesPage from '../certificates/CertificatesPage.jsx';
import TemplatesPage from '../templates/TemplatesPage.jsx';
import StandardsPage from '../standards/StandardsPage.jsx';
import BlogPage from '../blog/BlogPage.jsx';
import LegalPage from './LegalPage.jsx';
import SeoHead from '../ui/SeoHead.jsx';
import TccShareModal from '../ui/TccShareModal.jsx';
import LandscapeLabView from './LandscapeLabView.jsx';
import GlossaryBottomSheet from '../ui/GlossaryBottomSheet.jsx';
import ToastNotification from '../ui/ToastNotification.jsx';
import ShareScenarioButton from '../ui/ShareScenarioButton.jsx';
import CrawlerSemanticText from '../ui/CrawlerSemanticText.jsx';
import FirstVisitBanner from '../ui/FirstVisitBanner.jsx';
import { parseUrlLabState } from '../../utils/deepLink.js';
import { useQuizStore } from '../../store/useQuizStore.js';
import { useThemeStore } from '../../store/useThemeStore.js';
import { usePerformanceStore } from '../../store/usePerformanceStore.js';
import { useAudioStore } from '../../store/useAudioStore.js';
import { LAB_XP_CONFIG, LAB_ORDER, TOTAL_LABS } from '../../core/learning/progressConfig.js';
import { 
  Zap, 
  Sliders, 
  Home, 
  ShieldCheck, 
  Activity, 
  ChevronUp, 
  ChevronDown, 
  Cpu, 
  Layers, 
  Menu, 
  Sparkles, 
  Grid, 
  Sun, 
  Moon, 
  Share2, 
  HelpCircle, 
  CheckCircle2, 
  ArrowRight, 
  Flame, 
  Award, 
  WifiOff, 
  Download, 
  Gauge, 
  X, 
  FlaskConical, 
  MoreHorizontal,
  BookOpen,
  Volume2,
  VolumeX
} from 'lucide-react';

export default function AppShell() {
  const mobileNavTab = useLabStore((s) => s.mobileNavTab);
  const setMobileNavTab = useLabStore((s) => s.setMobileNavTab);
  const completedLabs = useLabStore((s) => s.completedLabs) || [];
  const xp = useLabStore((s) => s.xp) || 0;
  const streak = useLabStore((s) => s.streak) || 1;
  const trackLabTime = useLabStore((s) => s.trackLabTime);
  const fuseState = useLabStore((s) => s.fuseState);
  const mcbState = useMcbStore((s) => s.mcbState);
  const mccbState = useMccbStore((s) => s.mccbState);
  const acbState = useAcbStore((s) => s.acbState);
  const relayState = useRelayStore((s) => s.relayState);
  const rcdState = useRcdStore((s) => s.rcdState);
  const selectivityEval = useSelectivityStore((s) => s.evaluation);
  const earnedCertificates = useQuizStore((s) => s.earnedCertificates) || [];
  const xpToast = useLabStore((s) => s.xpToast);
  const [activeToast, setActiveToast] = useState(null);

  useEffect(() => {
    if (xpToast && xpToast.timestamp) {
      setActiveToast(xpToast);
      const timer = setTimeout(() => {
        setActiveToast(null);
      }, 3500);
      return () => clearTimeout(timer);
    }
  }, [xpToast]);

  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [mobileRightSheetOpen, setMobileRightSheetOpen] = useState(false);
  const [mobileLabsSheetOpen, setMobileLabsSheetOpen] = useState(false);
  const [desktopDropdownOpen, setDesktopDropdownOpen] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [tccShareModalOpen, setTccShareModalOpen] = useState(false);
  const [selectedBlogSlug, setSelectedBlogSlug] = useState(null);
  const [showTripSharePrompt, setShowTripSharePrompt] = useState(false);
  const [tourForceOpen, setTourForceOpen] = useState(false);

  // Performance & Mobile Store
  const lowDataMode = usePerformanceStore((s) => s.lowDataMode);
  const toggleLowDataMode = usePerformanceStore((s) => s.toggleLowDataMode);

  // Mobile / PWA / Offline states
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showInstallBanner, setShowInstallBanner] = useState(false);
  const [isOffline, setIsOffline] = useState(typeof navigator !== 'undefined' ? !navigator.onLine : false);
  const [isLandscape, setIsLandscape] = useState(false);

  const dropdownRef = useRef(null);
  const theme = useThemeStore((s) => s.theme);
  const toggleTheme = useThemeStore((s) => s.toggleTheme);
  const isAudioMuted = useAudioStore((s) => s.isMuted);
  const toggleAudioMute = useAudioStore((s) => s.toggleMute);

  // Free Haptics on tap using navigator.vibrate(10)
  const triggerHaptic = () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate(10);
      }
    } catch (e) {}
  };

  // Close desktop dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDesktopDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // PWA beforeinstallprompt, visit counter, offline listener, and landscape mode detection
  useEffect(() => {
    // Check visit count for PWA prompt on 2nd visit
    try {
      const visitCount = parseInt(localStorage.getItem('psl_visit_count') || '0', 10) + 1;
      localStorage.setItem('psl_visit_count', visitCount.toString());
      const dismissed = localStorage.getItem('psl_install_dismissed');
      if (visitCount >= 2 && !dismissed) {
        setShowInstallBanner(true);
      }
    } catch (e) {}

    const handleBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      const dismissed = localStorage.getItem('psl_install_dismissed');
      if (!dismissed) {
        setShowInstallBanner(true);
      }
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstall);

    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    const checkLandscape = () => {
      // Landscape when width > height and max height <= 600 (phone / compact tablet landscape)
      const isLand = window.innerWidth > window.innerHeight && window.innerHeight <= 620;
      setIsLandscape(isLand);
    };
    checkLandscape();
    window.addEventListener('resize', checkLandscape);
    window.addEventListener('orientationchange', checkLandscape);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('resize', checkLandscape);
      window.removeEventListener('orientationchange', checkLandscape);
    };
  }, []);

  const handleInstallClick = async () => {
    triggerHaptic();
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setShowInstallBanner(false);
        try { localStorage.setItem('psl_install_dismissed', 'installed'); } catch (e) {}
      }
      setDeferredPrompt(null);
    } else {
      alert("To install Power Systems Lab:\n\n• On iOS (Safari): Tap the Share icon ⎋ and choose 'Add to Home Screen'\n• On Android (Chrome): Tap the menu ⋮ and select 'Install app' or 'Add to Home screen'");
      setShowInstallBanner(false);
      try { localStorage.setItem('psl_install_dismissed', 'ios_prompted'); } catch (e) {}
    }
  };

  const handleDismissInstall = () => {
    triggerHaptic();
    setShowInstallBanner(false);
    try { localStorage.setItem('psl_install_dismissed', Date.now().toString()); } catch (e) {}
  };

  // Trip detection listener to offer "Share this TCC" after trip animation
  useEffect(() => {
    const isTripped = (
      fuseState === 'CLEARED' ||
      mcbState === 'TRIPPED' ||
      mccbState === 'TRIPPED' ||
      acbState === 'TRIPPED' ||
      relayState === 'TRIPPED' ||
      rcdState === 'TRIPPED'
    );
    if (isTripped) {
      setShowTripSharePrompt(true);
    } else {
      setShowTripSharePrompt(false);
    }
  }, [fuseState, mcbState, mccbState, acbState, relayState, rcdState]);

  // Sync initial and browser URL pathname
  useEffect(() => {
    const handleUrlSync = () => {
      const path = window.location.pathname;
      const searchParams = new URLSearchParams(window.location.search);
      const templateParam = searchParams.get('template');

      // Hydrate state from URL if parameters present
      const { labId: urlLabId, params: urlParams } = parseUrlLabState();
      if (urlLabId && urlParams && Object.keys(urlParams).length > 0) {
        if (urlLabId === 'mcb_lab' && typeof useMcbStore.getState().hydrateFromUrl === 'function') {
          useMcbStore.getState().hydrateFromUrl(urlParams);
        } else if (urlLabId === 'mccb_lab' && typeof useMccbStore.getState().hydrateFromUrl === 'function') {
          useMccbStore.getState().hydrateFromUrl(urlParams);
        } else if (urlLabId === 'fuse_lab' && typeof useLabStore.getState().hydrateFromUrl === 'function') {
          useLabStore.getState().hydrateFromUrl(urlParams);
        }
      }

      if (path.includes('/blog')) {
        setMobileNavTab('blog');
        const slugMatch = path.match(/\/blog\/([^/?#]+)/);
        if (slugMatch && slugMatch[1]) {
          setSelectedBlogSlug(slugMatch[1]);
        } else {
          setSelectedBlogSlug(null);
        }
      } else if (path.includes('/terms') || path.includes('/privacy')) {
        setMobileNavTab('terms');
      } else if (path.includes('/standards')) {
        setMobileNavTab('standards');
      } else if (path.includes('/templates')) {
        setMobileNavTab('templates');
      } else if (path.includes('/certificates')) {
        setMobileNavTab('certificates');
      } else if (path.includes('/lab/arcflash')) {
        setMobileNavTab('arcflash_lab');
      } else if (path.includes('/lab/transformer')) {
        setMobileNavTab('transformer_lab');
      } else if (path.includes('/lab/motor')) {
        setMobileNavTab('motor_lab');
      } else if (path.includes('/lab/shortcircuit')) {
        setMobileNavTab('shortcircuit_lab');
      } else if (path.includes('/lab/loadflow')) {
        setMobileNavTab('loadflow_lab');
      } else if (path.includes('/lab/rcd')) {
        setMobileNavTab('rcd_lab');
      } else if (path.includes('/lab/cable')) {
        setMobileNavTab('cable_lab');
      } else if (path.includes('/lab/selectivity')) {
        setMobileNavTab('selectivity_lab');
        if (templateParam) {
          useSelectivityStore.getState().loadTemplate(templateParam);
        }
      } else if (path.includes('/lab/relay')) {
        setMobileNavTab('relay_lab');
      } else if (path.includes('/lab/acb')) {
        setMobileNavTab('acb_lab');
      } else if (path.includes('/lab/mccb')) {
        setMobileNavTab('mccb_lab');
      } else if (path.includes('/lab/mcb')) {
        setMobileNavTab('mcb_lab');
      } else if (path.includes('/lab/fuse') || path.includes('/lab')) {
        setMobileNavTab('fuse_lab');
      } else {
        setMobileNavTab('home');
      }
    };

    handleUrlSync();
    window.addEventListener('popstate', handleUrlSync);
    return () => window.removeEventListener('popstate', handleUrlSync);
  }, [setMobileNavTab]);

  // Track active time spent on current lab
  useEffect(() => {
    if (mobileNavTab === 'home' || mobileNavTab === 'certificates' || mobileNavTab === 'templates' || mobileNavTab === 'blog' || mobileNavTab === 'standards') return;
    const interval = setInterval(() => {
      if (typeof trackLabTime === 'function') {
        trackLabTime(mobileNavTab, 1);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [mobileNavTab, trackLabTime]);

  const handleNavChange = (tab, slug = null) => {
    let cleanTab = tab;
    if (tab === 'arcflash') cleanTab = 'arcflash_lab';
    if (tab === 'transformer') cleanTab = 'transformer_lab';
    if (tab === 'motor') cleanTab = 'motor_lab';
    if (tab === 'fuse') cleanTab = 'fuse_lab';
    if (tab === 'mcb') cleanTab = 'mcb_lab';
    if (tab === 'mccb') cleanTab = 'mccb_lab';
    if (tab === 'acb') cleanTab = 'acb_lab';
    if (tab === 'relay') cleanTab = 'relay_lab';
    if (tab === 'cable') cleanTab = 'cable_lab';
    if (tab === 'rcd') cleanTab = 'rcd_lab';
    if (tab === 'selectivity') cleanTab = 'selectivity_lab';
    if (tab === 'loadflow') cleanTab = 'loadflow_lab';
    if (tab === 'shortcircuit') cleanTab = 'shortcircuit_lab';

    setMobileNavTab(cleanTab);
    if (cleanTab === 'blog') {
      setSelectedBlogSlug(slug || null);
      if (slug) {
        window.history.pushState(null, '', `/blog/${slug}`);
      } else {
        window.history.pushState(null, '', '/blog');
      }
    } else if (cleanTab === 'terms' || cleanTab === 'privacy') {
      window.history.pushState(null, '', '/terms');
    } else if (cleanTab === 'standards') {
      window.history.pushState(null, '', '/standards');
    } else if (cleanTab === 'templates') {
      window.history.pushState(null, '', '/templates');
    } else if (cleanTab === 'certificates') {
      window.history.pushState(null, '', '/certificates');
    } else if (cleanTab === 'arcflash_lab') {
      window.history.pushState(null, '', '/lab/arcflash');
    } else if (cleanTab === 'transformer_lab') {
      window.history.pushState(null, '', '/lab/transformer');
    } else if (cleanTab === 'motor_lab') {
      window.history.pushState(null, '', '/lab/motor');
    } else if (cleanTab === 'shortcircuit_lab') {
      window.history.pushState(null, '', '/lab/shortcircuit');
    } else if (cleanTab === 'fuse_lab') {
      window.history.pushState(null, '', '/lab/fuse');
    } else if (cleanTab === 'mcb_lab') {
      window.history.pushState(null, '', '/lab/mcb');
    } else if (cleanTab === 'mccb_lab') {
      window.history.pushState(null, '', '/lab/mccb');
    } else if (cleanTab === 'acb_lab') {
      window.history.pushState(null, '', '/lab/acb');
    } else if (cleanTab === 'relay_lab') {
      window.history.pushState(null, '', '/lab/relay');
    } else if (cleanTab === 'cable_lab') {
      window.history.pushState(null, '', '/lab/cable');
    } else if (cleanTab === 'rcd_lab') {
      window.history.pushState(null, '', '/lab/rcd');
    } else if (cleanTab === 'selectivity_lab') {
      window.history.pushState(null, '', '/lab/selectivity');
    } else if (cleanTab === 'loadflow_lab') {
      window.history.pushState(null, '', '/lab/loadflow');
    } else {
      window.history.pushState(null, '', '/');
    }
    setMobileSheetOpen(false);
    setMobileRightSheetOpen(false);
    setMobileLabsSheetOpen(false);
    setMobileDrawerOpen(false);
    setDesktopDropdownOpen(false);
  };

  const isHomeView = mobileNavTab === 'home';
  const isBlogView = mobileNavTab === 'blog';
  const isCertificatesView = mobileNavTab === 'certificates';
  const isTemplatesView = mobileNavTab === 'templates';
  const isStandardsView = mobileNavTab === 'standards';
  const isLegalView = mobileNavTab === 'terms' || mobileNavTab === 'privacy';
  const isArcFlashLab = mobileNavTab === 'arcflash_lab';
  const isTransformerLab = mobileNavTab === 'transformer_lab';
  const isMotorLab = mobileNavTab === 'motor_lab';
  const isFuseLab = mobileNavTab === 'fuse_lab';
  const isMcbLab = mobileNavTab === 'mcb_lab';
  const isMccbLab = mobileNavTab === 'mccb_lab';
  const isAcbLab = mobileNavTab === 'acb_lab';
  const isRelayLab = mobileNavTab === 'relay_lab';
  const isCableLab = mobileNavTab === 'cable_lab';
  const isRcdLab = mobileNavTab === 'rcd_lab';
  const isSelectivityLab = mobileNavTab === 'selectivity_lab';
  const isLoadflowLab = mobileNavTab === 'loadflow_lab';
  const isShortcircuitLab = mobileNavTab === 'shortcircuit_lab';

  const currentLabId = isHomeView ? 'home' : isBlogView ? 'blog' : isCertificatesView ? 'certificates' : isTemplatesView ? 'templates' : isStandardsView ? 'standards' : isArcFlashLab ? 'arcflash' : isTransformerLab ? 'transformer' : isMotorLab ? 'motor' : isShortcircuitLab ? 'shortcircuit' : isFuseLab ? 'fuse' : isMcbLab ? 'mcb' : isMccbLab ? 'mccb' : isAcbLab ? 'acb' : isRelayLab ? 'relay' : isCableLab ? 'cable' : isRcdLab ? 'rcd' : isSelectivityLab ? 'selectivity' : 'loadflow';
  const CurrentLabIcon = isHomeView ? Home : isBlogView ? BookOpen : isCertificatesView ? Award : isTemplatesView ? Layers : isStandardsView ? ShieldCheck : isArcFlashLab ? Flame : isTransformerLab ? Zap : isMotorLab ? Zap : isShortcircuitLab ? Flame : isFuseLab ? ShieldCheck : isMcbLab ? Cpu : isMccbLab ? Sliders : isAcbLab ? Zap : isRelayLab ? Cpu : isCableLab ? Zap : isRcdLab ? Zap : isSelectivityLab ? Layers : Activity;
  const currentLabLabel = isHomeView ? 'Home' : isBlogView ? 'Engineering Blog' : isCertificatesView ? 'Certificates' : isTemplatesView ? 'SLD Templates' : isStandardsView ? 'IEC Standards' : isArcFlashLab ? 'Arc Flash Lab' : isTransformerLab ? 'Transformer Lab' : isMotorLab ? 'Motor Lab' : isShortcircuitLab ? 'Short-Circuit Lab' : isFuseLab ? 'Fuse Lab' : isMcbLab ? 'MCB Lab' : isMccbLab ? 'MCCB Lab' : isAcbLab ? 'ACB Lab' : isRelayLab ? 'Relay Lab' : isCableLab ? 'Cable Lab' : isRcdLab ? 'RCD Lab' : isSelectivityLab ? 'Selectivity' : 'Load Flow';

  const completedCount = completedLabs.length;
  const nextUncompletedLabKey = LAB_ORDER.find((id) => !completedLabs.includes(id));
  const nextLabConfig = nextUncompletedLabKey ? LAB_XP_CONFIG[nextUncompletedLabKey] : null;

  const labsList = [
    {
      id: 'arcflash_lab',
      name: 'Arc Flash Lab (IEEE 1584)',
      desc: '208-600V, 1-50kA, t 0.1-1s, D 450mm, Box/Open, Incident Energy E, PPE Cat 1-4 & Boundary',
      standard: 'IEEE 1584',
      icon: Flame,
      color: 'from-red-600 to-amber-700',
      tagColor: 'text-red-400 bg-red-950/80 border-red-800/60',
      activeColor: 'bg-red-500/20 text-red-400'
    },
    {
      id: 'transformer_lab',
      name: 'Transformer Lab (IEC 60076)',
      desc: '0.1-2.5MVA, %Z 4-6%, Dyn11, 8-12x Inrush 2nd harmonic FFT restraint, Buchholz & 87T zone',
      standard: 'IEC 60076',
      icon: Zap,
      color: 'from-amber-600 to-indigo-700',
      tagColor: 'text-amber-400 bg-amber-950/80 border-amber-800/60',
      activeColor: 'bg-amber-500/20 text-amber-400'
    },
    {
      id: 'motor_lab',
      name: 'Motor Starting Lab (IEC 60034)',
      desc: 'Motor 5-200kW, DOL 6-8x inrush, Star-Delta 2 steps, Soft-Starter & VFD 1.1x In',
      standard: 'IEC 60034',
      icon: Zap,
      color: 'from-amber-600 to-rose-700',
      tagColor: 'text-amber-400 bg-amber-950/80 border-amber-800/60',
      activeColor: 'bg-amber-500/20 text-amber-400'
    },
    {
      id: 'shortcircuit_lab',
      name: 'Short-Circuit Lab (IEC 60909)',
      desc: 'Grid Ssc 100-1000MVA, X/R 5-20, Bus1/Bus2/Line 50%, 3ph/LG/LL/LLG, Ik\'\', Ip, κ chart & Ith',
      standard: 'IEC 60909',
      icon: Zap,
      color: 'from-amber-600 to-rose-700',
      tagColor: 'text-amber-400 bg-amber-950/80 border-amber-800/60',
      activeColor: 'bg-amber-500/20 text-amber-400'
    },
    {
      id: 'loadflow_lab',
      name: 'Load Flow Lab (2-Bus AC)',
      desc: '2-Bus SLD, V1/V2 pu, P/Q loss, animated power flow arrows & line loading %',
      standard: 'IEEE 1547',
      icon: Activity,
      color: 'from-indigo-600 to-cyan-700',
      tagColor: 'text-cyan-400 bg-cyan-950/80 border-cyan-800/60',
      activeColor: 'bg-cyan-500/20 text-cyan-400'
    },
    {
      id: 'fuse_lab',
      name: 'Fuse Lab (IEC 60269)',
      desc: 'Sub-cycle melting, gG/aM curves, arc quench & I²t let-through',
      standard: 'IEC 60269',
      icon: ShieldCheck,
      color: 'from-emerald-600 to-teal-800',
      tagColor: 'text-emerald-400 bg-emerald-950/80 border-emerald-800/60',
      activeColor: 'bg-emerald-500/20 text-emerald-400'
    },
    {
      id: 'mcb_lab',
      name: 'MCB Lab (IEC 60898-1)',
      desc: 'Type B/C/D dual-release thermal bimetal & instantaneous magnetic trip',
      standard: 'IEC 60898',
      icon: Cpu,
      color: 'from-blue-600 to-indigo-800',
      tagColor: 'text-blue-400 bg-blue-950/80 border-blue-800/60',
      activeColor: 'bg-blue-500/20 text-blue-400'
    },
    {
      id: 'mccb_lab',
      name: 'MCCB Lab (IEC 60947-2)',
      desc: 'Electronic LSI dials (Ir, Isd, tsd, Ii), breaking capacities (25-70kA)',
      standard: 'IEC 60947-2',
      icon: Sliders,
      color: 'from-teal-600 to-emerald-800',
      tagColor: 'text-teal-400 bg-teal-950/80 border-teal-800/60',
      activeColor: 'bg-teal-500/20 text-teal-400'
    },
    {
      id: 'acb_lab',
      name: 'ACB Lab (IEC 60947-2 Cat B)',
      desc: 'Incomers 400A-2500A, Icw 50kA (1s/3s) withstand, Drawout rails & 230V UV coil',
      standard: 'IEC 60947-2',
      icon: Zap,
      color: 'from-blue-600 to-cyan-800',
      tagColor: 'text-cyan-400 bg-cyan-950/80 border-cyan-800/60',
      activeColor: 'bg-cyan-500/20 text-cyan-400'
    },
    {
      id: 'relay_lab',
      name: 'Relay Lab (IEC 60255 & IEEE)',
      desc: 'CT Ratios 100/5–800/5, Pickup Is, TMS dial, SI/VI/EI/LTI curves & ANSI 51',
      standard: 'IEC 60255',
      icon: Cpu,
      color: 'from-indigo-600 to-purple-800',
      tagColor: 'text-indigo-400 bg-indigo-950/80 border-indigo-800/60',
      activeColor: 'bg-indigo-500/20 text-indigo-400'
    },
    {
      id: 'cable_lab',
      name: 'Cable Sizing Lab (IEC 60364-5-52)',
      desc: 'Iz current capacity, R=ρL/A, X=0.08mΩ/m, %Vd drop vs length & 3% IEC limit',
      standard: 'IEC 60364',
      icon: Zap,
      color: 'from-blue-600 to-emerald-700',
      tagColor: 'text-cyan-400 bg-blue-950/80 border-blue-800/60',
      activeColor: 'bg-blue-500/20 text-cyan-400'
    },
    {
      id: 'rcd_lab',
      name: 'RCD / RCCB Lab (IEC 61008 / 62423)',
      desc: 'Type AC/A/F/B, Core Balance CT flux ΔΦ, 30-300mA IΔn, human body shock & waveforms',
      standard: 'IEC 61008',
      icon: Zap,
      color: 'from-emerald-600 to-teal-700',
      tagColor: 'text-emerald-400 bg-emerald-950/80 border-emerald-800/60',
      activeColor: 'bg-emerald-500/20 text-emerald-400'
    },
    {
      id: 'selectivity_lab',
      name: 'Selectivity & Coordination Lab',
      desc: 'Main Fuse (100A) → MCCB (63A) → MCB (16A) series SLD grading & CTI',
      standard: 'IEC 60947-2',
      icon: Layers,
      color: 'from-purple-600 to-pink-800',
      tagColor: 'text-purple-400 bg-purple-950/80 border-purple-800/60',
      activeColor: 'bg-purple-500/20 text-purple-400'
    }
  ];

  return (
    <div className="flex flex-col h-screen w-screen bg-[#080A0F] text-slate-100 overflow-hidden select-none overscroll-none">
      {/* Dynamic SEO Head and FAQ / Article Schema */}
      <SeoHead currentTab={mobileNavTab} articleSlug={selectedBlogSlug} />

      {/* Top Application Header */}
      <header className="h-14 bg-[#12151E] border-b border-[#1E2538] flex items-center justify-between px-3 sm:px-4 z-30 shrink-0 pt-safe">
        {/* Left: Mobile Hamburger / Desktop Brand */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Mobile Hamburger Menu Button */}
          <button
            type="button"
            onClick={() => setMobileDrawerOpen(true)}
            className="md:hidden p-2 rounded-xl bg-[#181D2C] text-slate-300 hover:text-white border border-[#2B354F] cursor-pointer min-w-[42px] min-h-[42px] flex items-center justify-center active:scale-95 transition-transform"
            aria-label="Open Labs Menu"
          >
            <Menu className="w-5 h-5 text-[#5B8DEF]" />
          </button>

          {/* Brand Logo & Title */}
          <div 
            onClick={() => handleNavChange('home')}
            className="flex items-center gap-2 cursor-pointer group"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#5B8DEF] to-purple-700 flex items-center justify-center shadow-md shadow-purple-500/20 group-hover:scale-105 transition-transform shrink-0">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-sm sm:text-base tracking-tight text-white font-sans">
                  Power Systems Lab
                </span>
                <span className="text-[9px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-purple-950 text-purple-400 border border-purple-800/50 hidden xs:inline-block">
                  {isSelectivityLab ? 'Selectivity' : isMccbLab ? 'MCCB' : isMcbLab ? 'MCB' : isFuseLab ? 'Fuse' : '4 Labs Active'}
                </span>
              </div>
              <p className="text-[10px] text-slate-400 hidden sm:block">
                {isSelectivityLab 
                  ? 'Main Fuse (100A) → MCCB (63A) → MCB (16A) Coordination SLD' 
                  : isMccbLab
                  ? 'MCCB Electronic LSI 4-Dial Tuning & TMD Trip Physics'
                  : isMcbLab 
                  ? 'MCB Dual-Zone Physics & SLD Simulator' 
                  : isFuseLab
                  ? 'High Voltage & Low Voltage Protection Lab'
                  : 'Interactive IEC Protection & SLD Simulator'}
              </p>
            </div>
          </div>
        </div>

        {/* Desktop Navigation Tabs with Labs Dropdown */}
        <div className="hidden md:flex items-center gap-1.5 bg-[#080A0F] p-1 rounded-xl border border-[#1E2538]">
          <button
            onClick={() => handleNavChange('home')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
              isHomeView 
                ? 'bg-[#1E2538] text-white shadow-sm' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Home className="w-3.5 h-3.5" />
            <span>Home</span>
          </button>

          {/* Desktop Labs Dropdown Menu */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setDesktopDropdownOpen(!desktopDropdownOpen)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                !isHomeView 
                  ? 'bg-[#1E2538] text-[#5B8DEF] font-bold border border-[#2B354F]' 
                  : 'text-slate-300 hover:text-white hover:bg-[#151924]'
              }`}
            >
              <Grid className="w-3.5 h-3.5 text-[#5B8DEF]" />
              <span>Labs</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${desktopDropdownOpen ? 'rotate-180 text-white' : 'text-slate-400'}`} />
            </button>

            {/* Desktop Labs Dropdown Popup */}
            {desktopDropdownOpen && (
              <div className="absolute top-full left-0 mt-2 w-72 bg-[#12151E] border border-[#232B40] rounded-2xl shadow-2xl p-2 z-50 flex flex-col gap-1 backdrop-blur-xl">
                <div className="px-2.5 py-1.5 text-[10px] font-mono uppercase tracking-wider text-slate-400 border-b border-[#1E2538]">
                  Active Protection Labs ({labsList.length})
                </div>
                {labsList.map((lab) => {
                  const Icon = lab.icon;
                  const isSelected = mobileNavTab === lab.id;
                  return (
                    <button
                      key={lab.id}
                      onClick={() => handleNavChange(lab.id)}
                      className={`w-full text-left p-2.5 rounded-xl flex items-start gap-2.5 transition-all cursor-pointer ${
                        isSelected 
                          ? 'bg-[#1C2336] border border-[#5B8DEF]/60 ring-1 ring-[#5B8DEF]/30' 
                          : 'hover:bg-[#181D2C] border border-transparent'
                      }`}
                    >
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${lab.activeColor}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="flex-1 overflow-hidden">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-white truncate">
                            {lab.name}
                          </span>
                          <span className="text-[9px] font-mono px-1 py-0.2 rounded bg-emerald-950 text-emerald-300 border border-emerald-800/60">
                            Active
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-400 line-clamp-1 mt-0.5">
                          {lab.desc}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Quick Direct Lab Tabs on Desktop */}
          <button
            onClick={() => handleNavChange('transformer_lab')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
              isTransformerLab 
                ? 'bg-amber-600 text-white shadow-sm font-bold shadow-amber-900/40' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Zap className="w-3.5 h-3.5 text-amber-300" />
            <span>Transformer</span>
          </button>

          <button
            onClick={() => handleNavChange('motor_lab')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
              isMotorLab 
                ? 'bg-amber-600 text-white shadow-sm font-bold shadow-amber-900/40' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Zap className="w-3.5 h-3.5 text-amber-300" />
            <span>Motor</span>
          </button>

          <button
            onClick={() => handleNavChange('shortcircuit_lab')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
              isShortcircuitLab 
                ? 'bg-amber-600 text-white shadow-sm font-bold shadow-amber-900/40' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Zap className="w-3.5 h-3.5 text-amber-300" />
            <span>Short-Circuit</span>
          </button>

          <button
            onClick={() => handleNavChange('loadflow_lab')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
              isLoadflowLab 
                ? 'bg-cyan-600 text-white shadow-sm font-bold shadow-cyan-900/40' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Activity className="w-3.5 h-3.5 text-cyan-300" />
            <span>Load Flow</span>
          </button>

          <button
            onClick={() => handleNavChange('fuse_lab')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
              isFuseLab 
                ? 'bg-emerald-600 text-white shadow-sm font-bold shadow-emerald-950/50' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Fuse</span>
          </button>

          <button
            onClick={() => handleNavChange('mcb_lab')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
              isMcbLab 
                ? 'bg-blue-600 text-white shadow-sm font-bold shadow-blue-950/50' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>MCB</span>
          </button>

          <button
            onClick={() => handleNavChange('mccb_lab')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
              isMccbLab 
                ? 'bg-teal-600 text-white shadow-sm font-bold shadow-teal-950/50' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>MCCB</span>
          </button>

          <button
            onClick={() => handleNavChange('acb_lab')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
              isAcbLab 
                ? 'bg-cyan-600 text-white shadow-sm font-bold shadow-cyan-950/50' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>ACB</span>
          </button>

          <button
            onClick={() => handleNavChange('relay_lab')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
              isRelayLab 
                ? 'bg-indigo-600 text-white shadow-sm font-bold shadow-indigo-950/50' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Cpu className="w-3.5 h-3.5 text-indigo-300" />
            <span>Relay</span>
          </button>

          <button
            onClick={() => handleNavChange('cable_lab')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
              isCableLab 
                ? 'bg-blue-600 text-white shadow-sm font-bold shadow-blue-950/50' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Zap className="w-3.5 h-3.5 text-cyan-300" />
            <span>Cable</span>
          </button>

          <button
            onClick={() => handleNavChange('rcd_lab')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
              isRcdLab 
                ? 'bg-emerald-600 text-white shadow-sm font-bold shadow-emerald-950/50' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Zap className="w-3.5 h-3.5 text-yellow-300" />
            <span>RCD</span>
          </button>

          <button
            onClick={() => handleNavChange('selectivity_lab')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
              isSelectivityLab 
                ? 'bg-purple-600 text-white shadow-sm font-bold shadow-purple-900/40' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5 text-purple-300" />
            <span>Selectivity</span>
          </button>

          <button
            onClick={() => handleNavChange('standards')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all ${
              isStandardsView 
                ? 'bg-blue-600 text-white shadow-sm shadow-blue-950/60 ring-1 ring-blue-400/40' 
                : 'text-blue-300 hover:text-white hover:bg-blue-950/40 border border-blue-800/40'
            }`}
            title="IEC Standards & Verification Benchmarks"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
            <span>Standards</span>
            <span className="px-1.5 py-0.2 rounded-full text-[9px] font-mono bg-blue-950/90 text-blue-200 border border-blue-700/60">
              IEC/IEEE
            </span>
          </button>

          <button
            onClick={() => handleNavChange('blog')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all ${
              isBlogView 
                ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-sm shadow-cyan-950/60 ring-1 ring-cyan-400/40' 
                : 'text-cyan-300 hover:text-white hover:bg-cyan-950/40 border border-cyan-800/40'
            }`}
            title="Engineering Protection Guides & Deep Dives"
          >
            <BookOpen className="w-3.5 h-3.5 text-cyan-400" />
            <span>Blog</span>
            <span className="px-1.5 py-0.2 rounded-full text-[9px] font-mono bg-cyan-950/90 text-cyan-200 border border-cyan-700/60">
              5 Guides
            </span>
          </button>

          <button
            onClick={() => handleNavChange('templates')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all ${
              isTemplatesView 
                ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-sm shadow-purple-950/60 ring-1 ring-purple-400/40' 
                : 'text-purple-300 hover:text-white hover:bg-purple-950/40 border border-purple-800/40'
            }`}
            title="Pre-built Contractor SLD Templates"
          >
            <Layers className="w-3.5 h-3.5 text-purple-400" />
            <span>Templates</span>
            <span className="px-1.5 py-0.2 rounded-full text-[9px] font-mono bg-purple-950/90 text-purple-200 border border-purple-700/60">
              4 SLDs
            </span>
          </button>

          <button
            onClick={() => handleNavChange('certificates')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all ${
              isCertificatesView 
                ? 'bg-[#D4AF37] text-slate-950 shadow-sm shadow-amber-950/50' 
                : 'text-[#FDE047]/90 hover:text-[#FDE047] hover:bg-amber-500/10'
            }`}
            title="Earned Certificates & Exam Track"
          >
            <Award className="w-3.5 h-3.5 text-amber-400" />
            <span>Certs</span>
            {earnedCertificates.length > 0 && (
              <span className="px-1.5 py-0.2 rounded-full text-[9px] font-mono bg-black/40 text-amber-200">
                {earnedCertificates.length}
              </span>
            )}
          </button>
        </div>

        {/* Learning Progress Widget in Header */}
        <div 
          onClick={() => handleNavChange('certificates')}
          className="flex items-center gap-2 sm:gap-3 bg-[#080A0F]/90 px-2 sm:px-3 py-1 sm:py-1.5 rounded-xl border border-[#1E2538] hover:border-amber-500/40 shrink-0 cursor-pointer transition-all"
          title="Click to view Certification Track"
        >
          {/* Progress Bar & Counter */}
          <div className="flex flex-col gap-0.5 min-w-[70px] sm:min-w-[110px]">
            <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-mono leading-none">
              <span className="text-slate-300 font-bold">
                <span className="text-emerald-400 font-black">{completedCount}</span>
                <span className="text-slate-500">/{TOTAL_LABS}</span>
                <span className="hidden lg:inline text-slate-400 ml-1">labs</span>
              </span>
              <span className="text-emerald-400 font-bold text-[9px] sm:text-[10px]">
                {Math.round((completedCount / TOTAL_LABS) * 100)}%
              </span>
            </div>
            <div className="w-full h-1.5 bg-[#181D2C] rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-[#5B8DEF] via-emerald-400 to-teal-300 rounded-full transition-all duration-500"
                style={{ width: `${Math.max(4, (completedCount / TOTAL_LABS) * 100)}%` }}
              />
            </div>
          </div>

          {/* XP Badge */}
          <div className="flex items-center gap-1 px-1.5 sm:px-2 py-0.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300 font-mono text-[10px] sm:text-xs font-extrabold shrink-0" title="Total XP Earned">
            <Sparkles className="w-3 h-3 text-amber-400 shrink-0" />
            <span>{xp}</span>
            <span className="text-[9px] text-amber-400/80 font-bold hidden xs:inline">XP</span>
          </div>

          {/* Streak Badge */}
          {streak > 0 && (
            <div className="hidden sm:flex items-center gap-1 px-1.5 py-0.5 rounded-lg bg-orange-500/10 border border-orange-500/30 text-orange-300 font-mono text-[10px] font-bold shrink-0" title="Day Streak">
              <Flame className="w-3 h-3 text-orange-400 shrink-0" />
              <span>{streak}d</span>
            </div>
          )}
        </div>

        {/* Desktop Header Badges & Actions */}
        <div className="hidden md:flex items-center gap-2">
          {/* Low Data Mode Toggle (Header Button) */}
          <button
            type="button"
            onClick={() => {
              triggerHaptic();
              toggleLowDataMode();
            }}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer transition-all active:scale-95 ${
              lowDataMode
                ? 'bg-emerald-950/90 text-emerald-300 border-emerald-500/60 shadow-sm shadow-emerald-950/50 ring-1 ring-emerald-400/30 font-bold'
                : 'bg-[#080A0F] text-slate-300 hover:text-white border-[#1E2538] hover:border-slate-600'
            }`}
            title={lowDataMode ? "Low-Data Mode ON (Animations disabled, 15 FPS)" : "Switch to Low-Data Mode (15 FPS, Saves Battery)"}
          >
            <Gauge className={`w-3.5 h-3.5 ${lowDataMode ? 'text-emerald-400' : 'text-slate-400'}`} />
            <span>{lowDataMode ? 'Low-Data (15 FPS)' : 'Low-Data'}</span>
          </button>

          {isFuseLab && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#080A0F] border border-[#1E2538] text-xs font-mono">
              <span className={`w-2 h-2 rounded-full ${fuseState === 'CLEARED' ? 'bg-red-500 animate-ping' : fuseState === 'ARCING' ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400'}`} />
              <span className="text-slate-300">
                {fuseState === 'CLEARED' ? 'Fuse Blown' : fuseState === 'ARCING' ? 'Arcing' : 'Circuit Closed'}
              </span>
            </div>
          )}

          {isMcbLab && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#080A0F] border border-[#1E2538] text-xs font-mono">
              <span className={`w-2 h-2 rounded-full ${mcbState === 'TRIPPED' ? 'bg-red-500' : 'bg-emerald-400'}`} />
              <span className="text-slate-300">
                {mcbState === 'TRIPPED' ? 'MCB Tripped' : 'MCB Closed (I)'}
              </span>
            </div>
          )}

          {isMccbLab && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#080A0F] border border-[#1E2538] text-xs font-mono">
              <span className={`w-2 h-2 rounded-full ${mccbState === 'TRIPPED' ? 'bg-red-500' : 'bg-teal-400'}`} />
              <span className="text-slate-300">
                {mccbState === 'TRIPPED' ? 'MCCB Tripped' : 'MCCB Latched (ON)'}
              </span>
            </div>
          )}

          {isAcbLab && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#080A0F] border border-[#1E2538] text-xs font-mono">
              <span className={`w-2 h-2 rounded-full ${acbState === 'TRIPPED' ? 'bg-red-500' : 'bg-cyan-400'}`} />
              <span className="text-slate-300">
                {acbState === 'TRIPPED' ? 'ACB Tripped' : 'ACB In Service (ON)'}
              </span>
            </div>
          )}

          {isRelayLab && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#080A0F] border border-[#1E2538] text-xs font-mono">
              <span className={`w-2 h-2 rounded-full ${relayState === 'TRIPPED' ? 'bg-red-500 animate-ping' : relayState === 'PICKUP' ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400'}`} />
              <span className="text-slate-300">
                {relayState === 'TRIPPED' ? 'Relay Tripped (86)' : relayState === 'PICKUP' ? 'Relay Timing (51)' : 'Relay Armed (52a)'}
              </span>
            </div>
          )}

          {isRcdLab && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#080A0F] border border-[#1E2538] text-xs font-mono">
              <span className={`w-2 h-2 rounded-full ${rcdState === 'TRIPPED' || rcdState === 'TEST_TRIP' ? 'bg-red-500 animate-ping' : 'bg-emerald-400'}`} />
              <span className="text-slate-300">
                {rcdState === 'TEST_TRIP' ? 'Test Tripped' : rcdState === 'TRIPPED' ? 'RCD Tripped' : 'RCD Closed (I)'}
              </span>
            </div>
          )}

          {isSelectivityLab && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#080A0F] border border-[#1E2538] text-xs font-mono">
              <span className={`w-2 h-2 rounded-full ${selectivityEval?.isSelective ? 'bg-emerald-400' : 'bg-red-500 animate-pulse'}`} />
              <span className="text-slate-300">
                {selectivityEval?.isSelective ? 'Selective (✓)' : 'Miscoordinated (⚠)'}
              </span>
            </div>
          )}

          {/* Tour button for Fuse Lab */}
          {isFuseLab && (
            <button
              type="button"
              onClick={() => setTourForceOpen(true)}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#080A0F] text-slate-300 hover:text-white border border-[#1E2538] hover:border-slate-600 text-xs font-semibold cursor-pointer transition-all active:scale-95"
              title="Launch Onboarding Tour"
            >
              <HelpCircle className="w-3.5 h-3.5 text-[#5B8DEF]" />
              <span>Tour</span>
            </button>
          )}

          {/* Share Scenario Button (Deep-Linked URL with Copy Toast) */}
          {!isHomeView && (
            <ShareScenarioButton variant="header" />
          )}

          {/* Share TCC & Results Card Button */}
          {!isHomeView && (
            <button
              type="button"
              onClick={() => setShareModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-blue-600/30 to-purple-600/30 hover:from-blue-600/50 hover:to-purple-600/50 text-blue-200 border border-blue-500/40 text-xs font-bold cursor-pointer transition-all active:scale-95 shadow-sm"
              title="Share / Export TCC & Results Card"
            >
              <Share2 className="w-3.5 h-3.5 text-[#5B8DEF]" />
              <span>Card</span>
            </button>
          )}

          {/* Physics Sound Mute / Unmute Toggle */}
          <button
            type="button"
            onClick={() => {
              triggerHaptic();
              toggleAudioMute();
            }}
            className={`p-2 rounded-xl bg-[#080A0F] border border-[#1E2538] hover:border-slate-600 text-xs cursor-pointer transition-all active:scale-95 min-w-[36px] min-h-[36px] flex items-center justify-center ${
              isAudioMuted ? 'text-slate-500' : 'text-cyan-400'
            }`}
            title={isAudioMuted ? "Unmute Physics Audio Sound Effects" : "Mute Physics Audio Sound Effects"}
            aria-label="Toggle Audio Mute"
          >
            {isAudioMuted ? (
              <VolumeX className="w-4 h-4 text-slate-500" />
            ) : (
              <Volume2 className="w-4 h-4 text-cyan-400" />
            )}
          </button>

          {/* Dark / Light Mode Toggle Button */}
          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 rounded-xl bg-[#080A0F] text-slate-300 hover:text-white border border-[#1E2538] hover:border-slate-600 text-xs cursor-pointer transition-all active:scale-95 min-w-[36px] min-h-[36px] flex items-center justify-center"
            title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
            aria-label="Toggle Theme"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-blue-400" />
            )}
          </button>
        </div>

        {/* Mobile Header Quick Actions */}
        <div className="flex md:hidden items-center gap-1.5">
          {/* Mobile Sound Mute / Unmute Toggle */}
          <button
            type="button"
            onClick={() => {
              triggerHaptic();
              toggleAudioMute();
            }}
            className={`p-2 rounded-xl border cursor-pointer min-w-[38px] min-h-[38px] flex items-center justify-center active:scale-95 transition-all ${
              isAudioMuted
                ? 'bg-[#181D2C] text-slate-500 border-[#2B354F]'
                : 'bg-cyan-950/80 text-cyan-300 border-cyan-700/60'
            }`}
            aria-label="Toggle Audio Mute"
            title={isAudioMuted ? "Unmute Sound" : "Mute Sound"}
          >
            {isAudioMuted ? (
              <VolumeX className="w-4 h-4 text-slate-500" />
            ) : (
              <Volume2 className="w-4 h-4 text-cyan-400" />
            )}
          </button>
          {/* Offline badge in mobile header */}
          {isOffline && (
            <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-500/20 border border-amber-500/50 text-amber-300 text-[10px] font-bold animate-pulse" title="Offline Mode Active">
              <WifiOff className="w-3 h-3 shrink-0" />
              <span className="hidden xs:inline">Offline</span>
            </div>
          )}

          {/* Mobile Low-Data Toggle Button */}
          <button
            type="button"
            onClick={() => {
              triggerHaptic();
              toggleLowDataMode();
            }}
            className={`p-2 rounded-xl border cursor-pointer min-w-[38px] min-h-[38px] flex items-center justify-center active:scale-95 transition-all ${
              lowDataMode 
                ? 'bg-emerald-950 text-emerald-300 border-emerald-500/60 ring-1 ring-emerald-400/30' 
                : 'bg-[#181D2C] text-slate-300 border-[#2B354F]'
            }`}
            aria-label="Toggle Low-Data Mode"
            title={lowDataMode ? "Low-Data Mode ON (15 FPS)" : "Enable Low-Data Mode"}
          >
            <Gauge className={`w-4 h-4 ${lowDataMode ? 'text-emerald-400' : 'text-slate-400'}`} />
          </button>

          {/* Mobile Labs Sheet Quick Trigger */}
          <button
            type="button"
            onClick={() => setMobileLabsSheetOpen(true)}
            className="flex items-center gap-1 px-2.5 py-1.5 min-h-[38px] bg-[#181D2C] text-[#5B8DEF] rounded-xl text-xs font-bold border border-[#2B354F] cursor-pointer active:scale-95 shadow-sm"
            aria-label="View Active Labs"
          >
            <Grid className="w-3.5 h-3.5" />
            <span>Labs</span>
          </button>

          {/* Mobile Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 rounded-xl bg-[#181D2C] text-slate-300 border border-[#2B354F] cursor-pointer min-w-[38px] min-h-[38px] flex items-center justify-center active:scale-95"
            aria-label="Toggle Theme"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-blue-400" />
            )}
          </button>

          {!isHomeView && (
            <>
              <button
                type="button"
                onClick={() => setShareModalOpen(true)}
                className="p-2 rounded-xl bg-[#1a2133] text-blue-300 border border-blue-800/40 cursor-pointer min-w-[38px] min-h-[38px] flex items-center justify-center active:scale-95"
                aria-label="Share Results"
                title="Share Results"
              >
                <Share2 className="w-4 h-4 text-[#5B8DEF]" />
              </button>

              <button
                type="button"
                onClick={() => setMobileSheetOpen(true)}
                className="flex items-center gap-1 px-2.5 py-1.5 min-h-[38px] bg-[#1a2133] text-blue-300 rounded-xl text-xs font-semibold border border-blue-800/40 cursor-pointer active:scale-95 shadow-sm"
              >
                <Sliders className="w-3.5 h-3.5 text-[#5B8DEF]" />
                <span>Controls</span>
              </button>

              <button
                type="button"
                onClick={() => setMobileRightSheetOpen(true)}
                className="flex items-center gap-1 px-2.5 py-1.5 min-h-[38px] bg-[#1e2538] text-slate-200 rounded-xl text-xs font-semibold border border-[#2B354F] cursor-pointer active:scale-95 shadow-sm"
              >
                <Activity className="w-3.5 h-3.5 text-purple-400" />
                <span>Charts</span>
              </button>
            </>
          )}
        </div>
      </header>

      {/* PWA 2nd-Visit / beforeinstallprompt Banner */}
      {showInstallBanner && (
        <div className="w-full bg-gradient-to-r from-blue-950 via-[#111827] to-indigo-950 border-b border-blue-500/40 px-3 sm:px-4 py-2 sm:py-2.5 shadow-xl flex items-center justify-between gap-3 z-30 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-blue-600/30 border border-blue-400/40 flex items-center justify-center shrink-0 shadow-sm">
              <Download className="w-4 h-4 text-blue-400" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-white truncate flex items-center gap-1.5">
                <span>Install Power Systems Lab - Works offline on site</span>
                <span className="text-[9px] font-mono font-bold px-1.5 py-0.2 rounded bg-emerald-950 text-emerald-300 border border-emerald-800/60 hidden sm:inline-block">
                  PWA Ready
                </span>
              </div>
              <div className="text-[11px] text-blue-200/80 hidden xs:block truncate">
                Run TCC selectivity, fault calculations &amp; arc flash tests on site with zero internet.
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleInstallClick}
              className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-md active:scale-95 cursor-pointer flex items-center gap-1.5 transition-all"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Install App</span>
            </button>
            <button
              type="button"
              onClick={handleDismissInstall}
              className="p-1.5 rounded-xl hover:bg-white/10 text-slate-400 hover:text-white cursor-pointer transition-colors"
              aria-label="Dismiss Install Banner"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Offline Mode Alert Badge (if offline) */}
      {isOffline && (
        <div className="w-full bg-amber-950/90 border-b border-amber-500/40 px-3 py-1.5 shadow-md flex items-center justify-center gap-2 z-20 shrink-0 text-xs font-bold text-amber-200">
          <WifiOff className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
          <span>Offline mode - All labs work offline</span>
        </div>
      )}

      {/* Main Responsive Body Area */}
      {isHomeView ? (
        <div className="flex-1 h-full overflow-y-auto">
          <HomePage onSelectLab={(tab) => handleNavChange(tab)} />
        </div>
      ) : isBlogView ? (
        <div className="flex-1 h-full overflow-y-auto">
          <BlogPage 
            initialSlug={selectedBlogSlug}
            onSelectLab={(tab) => handleNavChange(tab)} 
            onBackHome={() => handleNavChange('home')} 
          />
        </div>
      ) : isCertificatesView ? (
        <div className="flex-1 h-full overflow-y-auto">
          <CertificatesPage 
            onSelectLab={(tab) => handleNavChange(tab)} 
            onBackHome={() => handleNavChange('home')} 
          />
        </div>
      ) : isStandardsView ? (
        <div className="flex-1 h-full overflow-y-auto">
          <StandardsPage 
            onSelectLab={(tab) => handleNavChange(tab)} 
            onBackHome={() => handleNavChange('home')} 
          />
        </div>
      ) : isTemplatesView ? (
        <div className="flex-1 h-full overflow-y-auto">
          <TemplatesPage 
            onSelectLab={(tab) => handleNavChange(tab)} 
            onBackHome={() => handleNavChange('home')} 
          />
        </div>
      ) : isLegalView ? (
        <div className="flex-1 h-full overflow-y-auto">
          <LegalPage 
            onBackHome={() => handleNavChange('home')} 
          />
        </div>
      ) : isArcFlashLab ? (
        /* ARC FLASH LAB (IEEE 1584 / NFPA 70E) */
        <LandscapeLabView
          isLandscape={isLandscape}
          leftPanel={<ArcFlashLeftPanel />}
          canvas={<ArcFlashCanvas />}
          rightPanel={<ArcFlashRightPanel />}
          leftTitle="Arc Flash Parameters"
          rightTitle="Incident Energy & Results"
          bottomMobileAction={
            <button
              type="button"
              onClick={() => setMobileSheetOpen(true)}
              className="flex-1 min-h-[48px] bg-gradient-to-r from-red-600 via-amber-600 to-red-700 active:from-red-700 active:to-amber-800 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-red-950/60 cursor-pointer"
            >
              <Flame className="w-4 h-4 text-amber-300" />
              <span>Arc Flash Parameters &amp; Config</span>
              <ChevronUp className="w-4 h-4 ml-1 opacity-75" />
            </button>
          }
        />
      ) : isTransformerLab ? (
        /* TRANSFORMER LAB (IEC 60076) */
        <LandscapeLabView
          isLandscape={isLandscape}
          leftPanel={<TransformerLeftPanel />}
          canvas={<TransformerCanvas />}
          rightPanel={<TransformerRightPanel />}
          leftTitle="Transformer Setup"
          rightTitle="Inrush Waveforms & Protection"
          bottomMobileAction={
            <button
              type="button"
              onClick={() => setMobileSheetOpen(true)}
              className="flex-1 min-h-[48px] bg-gradient-to-r from-amber-600 via-indigo-600 to-amber-700 active:from-amber-700 active:to-indigo-800 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-amber-950/60 cursor-pointer"
            >
              <Zap className="w-4 h-4 text-amber-300" />
              <span>Transformer Setup &amp; Controls</span>
              <ChevronUp className="w-4 h-4 ml-1 opacity-75" />
            </button>
          }
        />
      ) : isMotorLab ? (
        /* MOTOR STARTING LAB (IEC 60034) */
        <LandscapeLabView
          isLandscape={isLandscape}
          leftPanel={<MotorLeftPanel />}
          canvas={<MotorCanvas />}
          rightPanel={<MotorRightPanel />}
          leftTitle="Motor Starting Setup"
          rightTitle="Torque & Starting Curves"
          bottomMobileAction={
            <button
              type="button"
              onClick={() => setMobileSheetOpen(true)}
              className="flex-1 min-h-[48px] bg-gradient-to-r from-amber-600 via-rose-600 to-amber-700 active:from-amber-700 active:to-rose-800 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-amber-950/60 cursor-pointer"
            >
              <Zap className="w-4 h-4 text-amber-300" />
              <span>Motor Setup &amp; Start Controls</span>
              <ChevronUp className="w-4 h-4 ml-1 opacity-75" />
            </button>
          }
        />
      ) : isFuseLab ? (
        /* FUSE LAB 3-PANEL SHELL */
        <LandscapeLabView
          isLandscape={isLandscape}
          leftPanel={<LeftPanel />}
          canvas={<PowerCanvas />}
          rightPanel={<RightPanel />}
          leftTitle="Fuse Rating & Fault Setup"
          rightTitle="TCC Curves & Arc Physics"
          bottomMobileAction={
            <button
              type="button"
              onClick={() => setMobileSheetOpen(true)}
              className="flex-1 min-h-[48px] bg-gradient-to-r from-red-600 to-red-700 active:from-red-700 active:to-red-800 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-red-950/60 cursor-pointer"
            >
              <Zap className="w-4 h-4 text-yellow-300" />
              <span>Fuse Setup &amp; Inject Fault</span>
              <ChevronUp className="w-4 h-4 ml-1 opacity-75" />
            </button>
          }
        />
      ) : isMcbLab ? (
        /* MCB LAB 3-PANEL SHELL */
        <LandscapeLabView
          isLandscape={isLandscape}
          leftPanel={<McbLeftPanel />}
          canvas={<McbPowerCanvas />}
          rightPanel={<McbRightPanel />}
          leftTitle="MCB Curve & Tuning"
          rightTitle="Trip Zones & Oscilloscope"
          bottomMobileAction={
            <button
              type="button"
              onClick={() => setMobileSheetOpen(true)}
              className="flex-1 min-h-[48px] bg-gradient-to-r from-red-600 to-red-700 active:from-red-700 active:to-red-800 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-red-950/60 cursor-pointer"
            >
              <Zap className="w-4 h-4 text-yellow-300" />
              <span>MCB Setup &amp; Inject Fault</span>
              <ChevronUp className="w-4 h-4 ml-1 opacity-75" />
            </button>
          }
        />
      ) : isMccbLab ? (
        /* MCCB LAB 3-PANEL SHELL */
        <LandscapeLabView
          isLandscape={isLandscape}
          leftPanel={<MccbLeftPanel />}
          canvas={<MccbPowerCanvas />}
          rightPanel={<MccbRightPanel />}
          leftTitle="MCCB Electronic Trip Dials"
          rightTitle="LSI Curves & Short-Time Delay"
          bottomMobileAction={
            <button
              type="button"
              onClick={() => setMobileSheetOpen(true)}
              className="flex-1 min-h-[48px] bg-gradient-to-r from-red-600 to-red-700 active:from-red-700 active:to-red-800 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-red-950/60 cursor-pointer"
            >
              <Zap className="w-4 h-4 text-yellow-300" />
              <span>MCCB Setup &amp; Inject Fault</span>
              <ChevronUp className="w-4 h-4 ml-1 opacity-75" />
            </button>
          }
        />
      ) : isAcbLab ? (
        /* ACB LAB 3-PANEL SHELL (CATEGORY B INCOMER) */
        <LandscapeLabView
          isLandscape={isLandscape}
          leftPanel={<AcbLeftPanel />}
          canvas={<AcbPowerCanvas />}
          rightPanel={<AcbRightPanel />}
          leftTitle="ACB Micrologic Dials"
          rightTitle="Icw / Icu Withstand & Curves"
          bottomMobileAction={
            <button
              type="button"
              onClick={() => setMobileSheetOpen(true)}
              className="flex-1 min-h-[48px] bg-gradient-to-r from-red-600 to-rose-700 active:from-red-700 active:to-rose-800 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-red-950/60 cursor-pointer"
            >
              <Zap className="w-4 h-4 text-yellow-300" />
              <span>ACB Setup &amp; Inject Fault</span>
              <ChevronUp className="w-4 h-4 ml-1 opacity-75" />
            </button>
          }
        />
      ) : isRelayLab ? (
        /* RELAY LAB 3-PANEL SHELL (ANSI 51 NUMERICAL IDMT) */
        <LandscapeLabView
          isLandscape={isLandscape}
          leftPanel={<RelayLeftPanel />}
          canvas={<RelayPowerCanvas />}
          rightPanel={<RelayRightPanel />}
          leftTitle="ANSI 51 IDMT Settings"
          rightTitle="Pickup Timing & Trip Signals"
          bottomMobileAction={
            <button
              type="button"
              onClick={() => setMobileSheetOpen(true)}
              className="flex-1 min-h-[48px] bg-gradient-to-r from-indigo-600 to-purple-700 active:from-indigo-700 active:to-purple-800 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-indigo-950/60 cursor-pointer"
            >
              <Zap className="w-4 h-4 text-yellow-300" />
              <span>Relay Setup &amp; Inject Fault</span>
              <ChevronUp className="w-4 h-4 ml-1 opacity-75" />
            </button>
          }
        />
      ) : isCableLab ? (
        /* CABLE SIZING LAB (IEC 60364-5-52) */
        <LandscapeLabView
          isLandscape={isLandscape}
          leftPanel={<CableLeftPanel />}
          canvas={<CablePowerCanvas />}
          rightPanel={<CableRightPanel />}
          leftTitle="Cable Derating & Standards"
          rightTitle="Voltage Drop & Thermal Limits"
          bottomMobileAction={
            <button
              type="button"
              onClick={() => setMobileSheetOpen(true)}
              className="flex-1 min-h-[48px] bg-gradient-to-r from-blue-600 to-emerald-700 active:from-blue-700 active:to-emerald-800 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-blue-950/60 cursor-pointer"
            >
              <Zap className="w-4 h-4 text-cyan-300" />
              <span>Cable Sizing &amp; Parameters</span>
              <ChevronUp className="w-4 h-4 ml-1 opacity-75" />
            </button>
          }
        />
      ) : isRcdLab ? (
        /* RCD / RCCB LAB (IEC 61008 / 62423) */
        <LandscapeLabView
          isLandscape={isLandscape}
          leftPanel={<RcdLeftPanel />}
          canvas={<RcdPowerCanvas />}
          rightPanel={<RcdRightPanel />}
          leftTitle="RCD Sensitivities & Classes"
          rightTitle="Toroid Flux & Trip Times"
          bottomMobileAction={
            <button
              type="button"
              onClick={() => setMobileSheetOpen(true)}
              className="flex-1 min-h-[48px] bg-gradient-to-r from-red-600 via-rose-600 to-red-700 active:from-red-700 active:to-rose-800 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-red-950/60 cursor-pointer"
            >
              <Zap className="w-4 h-4 text-yellow-300" />
              <span>RCD Setup &amp; Inject Fault</span>
              <ChevronUp className="w-4 h-4 ml-1 opacity-75" />
            </button>
          }
        />
      ) : isShortcircuitLab ? (
        /* SHORT-CIRCUIT LAB (IEC 60909) */
        <LandscapeLabView
          isLandscape={isLandscape}
          leftPanel={<ShortCircuitLeftPanel />}
          canvas={<ShortCircuitCanvas />}
          rightPanel={<ShortCircuitRightPanel />}
          leftTitle="IEC 60909 Grid Fault Setup"
          rightTitle="Ik'' Subtransient Vector Plots"
          bottomMobileAction={
            <button
              type="button"
              onClick={() => setMobileSheetOpen(true)}
              className="flex-1 min-h-[48px] bg-gradient-to-r from-amber-600 via-rose-600 to-amber-700 active:from-amber-700 active:to-rose-800 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-amber-950/60 cursor-pointer"
            >
              <Zap className="w-4 h-4 text-amber-300" />
              <span>Short-Circuit Setup &amp; Fault</span>
              <ChevronUp className="w-4 h-4 ml-1 opacity-75" />
            </button>
          }
        />
      ) : isLoadflowLab ? (
        /* 2-BUS LOAD FLOW LAB */
        <LandscapeLabView
          isLandscape={isLandscape}
          leftPanel={<LoadflowLeftPanel />}
          canvas={<LoadflowCanvas />}
          rightPanel={<LoadflowRightPanel />}
          leftTitle="2-Bus Grid & Line Setup"
          rightTitle="Newton-Raphson Voltage Profile"
          bottomMobileAction={
            <button
              type="button"
              onClick={() => setMobileSheetOpen(true)}
              className="flex-1 min-h-[48px] bg-gradient-to-r from-cyan-600 via-indigo-600 to-cyan-700 active:from-cyan-700 active:to-indigo-800 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-cyan-950/60 cursor-pointer"
            >
              <Activity className="w-4 h-4 text-cyan-300" />
              <span>Load Flow Grid &amp; Line Setup</span>
              <ChevronUp className="w-4 h-4 ml-1 opacity-75" />
            </button>
          }
        />
      ) : (
        /* SELECTIVITY LAB (3 DEVICES IN SERIES) */
        <LandscapeLabView
          isLandscape={isLandscape}
          leftPanel={<SelectivityLeftPanel />}
          canvas={<SelectivityCanvas />}
          rightPanel={<SelectivityRightPanel />}
          leftTitle="Cascade Dial Settings"
          rightTitle="Cascade TCC Curves & Evaluation"
          bottomMobileAction={
            <button
              type="button"
              onClick={() => setMobileSheetOpen(true)}
              className="flex-1 min-h-[48px] bg-gradient-to-r from-red-600 to-red-700 active:from-red-700 active:to-red-800 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-red-950/60 cursor-pointer"
            >
              <Zap className="w-4 h-4 text-yellow-300" />
              <span>Selectivity Setup &amp; Inject</span>
              <ChevronUp className="w-4 h-4 ml-1 opacity-75" />
            </button>
          }
        />
      )}

      {/* Quiz Drawer on all active laboratories */}
      {!isHomeView && !isCertificatesView && (
        <QuizDrawer labId={mobileNavTab} />
      )}

      {/* Global Standards Glossary BottomSheet */}
      <GlossaryBottomSheet />

      {/* Slide-out Left Navigation Drawer (Mobile Hamburger) */}
      <MobileDrawer
        isOpen={mobileDrawerOpen}
        onClose={() => setMobileDrawerOpen(false)}
        currentLab={currentLabId}
        onSelectLab={(labId) => handleNavChange(labId)}
      />

      {/* Mobile Bottom Sheet for Labs List */}
      <BottomSheet
        isOpen={mobileLabsSheetOpen}
        onClose={() => setMobileLabsSheetOpen(false)}
        title="Virtual Protection Laboratories"
      >
        <div className="space-y-3 p-1">
          <div className="text-xs text-slate-400 leading-relaxed mb-2">
            Select an active laboratory to open interactive SLD physics simulation and dual-channel oscilloscopes.
          </div>
          {labsList.map((lab) => {
            const Icon = lab.icon;
            const isSelected = mobileNavTab === lab.id;
            return (
              <button
                key={lab.id}
                type="button"
                onClick={() => handleNavChange(lab.id)}
                className={`w-full p-3.5 rounded-2xl border text-left flex items-center justify-between transition-all cursor-pointer min-h-[72px] ${
                  isSelected
                    ? 'bg-gradient-to-r from-[#18233C] to-[#141C30] border-[#5B8DEF] ring-1 ring-[#5B8DEF]/60 shadow-lg'
                    : 'bg-[#131622] border-[#1E2538] hover:border-slate-600 text-slate-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-11 h-11 rounded-xl bg-gradient-to-tr ${lab.color} flex items-center justify-center text-white shrink-0 shadow-md`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-white">
                        {lab.name}
                      </span>
                      <span className={`text-[9px] font-mono font-bold px-1.5 py-0.2 rounded border ${lab.tagColor}`}>
                        {lab.standard}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 line-clamp-2 mt-0.5">
                      {lab.desc}
                    </p>
                  </div>
                </div>

                <div className="shrink-0 ml-2">
                  <div className="w-7 h-7 rounded-lg bg-[#1E2538] flex items-center justify-center text-slate-300">
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </BottomSheet>

      {/* Bottom Sticky Banner on Mobile: "Next: MCCB Lab - 100XP ->" */}
      {nextLabConfig && (
        <div 
          onClick={() => handleNavChange(nextLabConfig.id)}
          className="md:hidden w-full px-3 py-2 bg-gradient-to-r from-[#0F172A] via-[#1E293B] to-[#0F172A] border-t border-[#334155] shadow-lg flex items-center justify-between text-xs cursor-pointer active:brightness-125 transition-all z-20 shrink-0"
        >
          <div className="flex items-center gap-2 overflow-hidden">
            <span className="flex h-2 w-2 relative shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="font-medium text-slate-300 truncate text-[11px]">
              Next: <span className="text-white font-bold">{nextLabConfig.name}</span>
            </span>
            <span className="text-[9px] font-mono font-extrabold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 shrink-0">
              +{nextLabConfig.xp} XP
            </span>
          </div>
          <div className="flex items-center gap-1 text-[#5B8DEF] font-bold shrink-0 text-[11px] pl-2">
            <span>Start</span>
            <ArrowRight className="w-3 h-3" />
          </div>
        </div>
      )}

      {/* Fixed Bottom Navigation Bar on Mobile (5 Icons: Home / Labs / Fuse / Selectivity / More) - 64px height, haptics, pb-safe */}
      <nav className="md:hidden h-16 min-h-[64px] bg-[#10131C]/95 backdrop-blur-xl border-t border-[#1E2538] flex items-center justify-around px-2 shrink-0 z-30 pb-safe shadow-2xl">
        {/* 1. Home */}
        <button
          type="button"
          onClick={() => handleNavChange('home')}
          className={`flex flex-col items-center justify-center min-w-[48px] flex-1 h-[56px] min-h-[48px] cursor-pointer transition-all active:scale-90 ${
            isHomeView ? 'text-[#5B8DEF] font-bold' : 'text-slate-400 hover:text-slate-200'
          }`}
          aria-label="Home"
        >
          <Home className={`w-5 h-5 mb-0.5 ${isHomeView ? 'text-[#5B8DEF]' : 'text-slate-400'}`} />
          <span className="text-[10px] font-bold">Home</span>
        </button>

        {/* 2. Labs */}
        <button
          type="button"
          onClick={() => {
            triggerHaptic();
            setMobileLabsSheetOpen(true);
          }}
          className={`flex flex-col items-center justify-center min-w-[48px] flex-1 h-[56px] min-h-[48px] cursor-pointer transition-all active:scale-90 ${
            mobileLabsSheetOpen || (!isHomeView && !isFuseLab && !isSelectivityLab && !isCertificatesView && !isStandardsView && !isTemplatesView)
              ? 'text-[#5B8DEF] font-bold'
              : 'text-slate-400 hover:text-slate-200'
          }`}
          aria-label="Labs"
        >
          <Grid className={`w-5 h-5 mb-0.5 ${
            mobileLabsSheetOpen || (!isHomeView && !isFuseLab && !isSelectivityLab && !isCertificatesView && !isStandardsView && !isTemplatesView)
              ? 'text-[#5B8DEF]'
              : 'text-slate-400'
          }`} />
          <span className="text-[10px] font-bold">Labs</span>
        </button>

        {/* 3. Fuse */}
        <button
          type="button"
          onClick={() => handleNavChange('fuse_lab')}
          className={`flex flex-col items-center justify-center min-w-[48px] flex-1 h-[56px] min-h-[48px] cursor-pointer transition-all active:scale-90 ${
            isFuseLab ? 'text-emerald-400 font-bold' : 'text-slate-400 hover:text-slate-200'
          }`}
          aria-label="Fuse"
        >
          <ShieldCheck className={`w-5 h-5 mb-0.5 ${isFuseLab ? 'text-emerald-400' : 'text-slate-400'}`} />
          <span className="text-[10px] font-bold">Fuse</span>
        </button>

        {/* 4. Selectivity */}
        <button
          type="button"
          onClick={() => handleNavChange('selectivity_lab')}
          className={`flex flex-col items-center justify-center min-w-[48px] flex-1 h-[56px] min-h-[48px] cursor-pointer transition-all active:scale-90 ${
            isSelectivityLab ? 'text-purple-400 font-bold' : 'text-slate-400 hover:text-slate-200'
          }`}
          aria-label="Selectivity"
        >
          <Layers className={`w-5 h-5 mb-0.5 ${isSelectivityLab ? 'text-purple-400' : 'text-slate-400'}`} />
          <span className="text-[10px] font-bold">Selectivity</span>
        </button>

        {/* 5. More */}
        <button
          type="button"
          onClick={() => {
            triggerHaptic();
            setMobileDrawerOpen(true);
          }}
          className={`flex flex-col items-center justify-center min-w-[48px] flex-1 h-[56px] min-h-[48px] cursor-pointer transition-all active:scale-90 ${
            mobileDrawerOpen || isCertificatesView || isStandardsView || isTemplatesView
              ? 'text-amber-400 font-bold'
              : 'text-slate-400 hover:text-slate-200'
          }`}
          aria-label="More"
        >
          <MoreHorizontal className={`w-5 h-5 mb-0.5 ${
            mobileDrawerOpen || isCertificatesView || isStandardsView || isTemplatesView
              ? 'text-amber-400'
              : 'text-slate-400'
          }`} />
          <span className="text-[10px] font-bold">More</span>
        </button>
      </nav>

      {/* Floating Prompt: Share this TCC after Trip Animation */}
      {showTripSharePrompt && !isHomeView && !isBlogView && !isCertificatesView && !isStandardsView && !isTemplatesView && (
        <div className="fixed bottom-20 right-4 sm:right-6 z-40 animate-bounce">
          <button
            type="button"
            onClick={() => {
              triggerHaptic();
              setTccShareModalOpen(true);
            }}
            className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-600 via-blue-600 to-indigo-600 hover:from-emerald-500 hover:to-blue-500 text-white font-bold text-xs sm:text-sm font-mono shadow-2xl shadow-emerald-950/80 border border-emerald-300/50 flex items-center gap-2.5 cursor-pointer active:scale-95 transition-all"
          >
            <Sparkles className="w-4 h-4 text-amber-300 animate-spin" />
            <span>Share this TCC (PNG)</span>
            <Share2 className="w-4 h-4 text-white" />
          </button>
        </div>
      )}

      {/* Dynamic Animated Floating XP Toast */}
      <AnimatePresence>
        {activeToast && (
          <motion.div
            key={activeToast.timestamp}
            initial={{ opacity: 0, y: -25, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -25, scale: 0.9 }}
            transition={{ type: 'spring', damping: 24, stiffness: 350 }}
            className="fixed top-16 left-1/2 -translate-x-1/2 z-50 pointer-events-none px-4"
          >
            <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-300 text-slate-950 font-mono font-black text-xs sm:text-sm shadow-2xl shadow-amber-500/50 border border-amber-200">
              <Sparkles className="w-4 h-4 fill-slate-950 text-slate-950 shrink-0" />
              <span>{activeToast.label}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Onboarding Tour Guide for Fuse Lab */}
      <TourGuide
        isFuseLab={isFuseLab}
        forceOpen={tourForceOpen}
        onCloseTour={() => setTourForceOpen(false)}
      />

      {/* General Lab Results Modal */}
      <ShareModal
        isOpen={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        currentLab={currentLabId}
      />

      {/* High-Resolution TCC Image & Web Share Modal */}
      <TccShareModal
        isOpen={tccShareModalOpen}
        onClose={() => setTccShareModalOpen(false)}
        labName={currentLabLabel}
        currentTab={mobileNavTab}
      />

      {/* LLM & Search Crawler Visually Hidden Semantic Text */}
      <CrawlerSemanticText currentLab={mobileNavTab} />

      {/* Deep Link Share Toast Notification */}
      <ToastNotification />

      {/* First Visit Educational Disclaimer Banner */}
      <FirstVisitBanner onViewTerms={() => handleNavChange('standards')} />
    </div>
  );
}
