import React, { useState, useEffect, useRef, lazy, Suspense } from 'react';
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
import { useMotorStore } from '../../store/useMotorStore.js';
import { useTransformerStore } from '../../store/useTransformerStore.js';
import { useArcFlashStore } from '../../store/useArcFlashStore.js';

const LeftPanel = lazy(() => import('../panels/LeftPanel.jsx'));
const RightPanel = lazy(() => import('../panels/RightPanel.jsx'));
const PowerCanvas = lazy(() => import('../canvas/PowerCanvas.jsx'));
const McbLeftPanel = lazy(() => import('../panels/McbLeftPanel.jsx'));
const McbRightPanel = lazy(() => import('../panels/McbRightPanel.jsx'));
const McbPowerCanvas = lazy(() => import('../canvas/McbPowerCanvas.jsx'));
const MccbLeftPanel = lazy(() => import('../panels/MccbLeftPanel.jsx'));
const MccbRightPanel = lazy(() => import('../panels/MccbRightPanel.jsx'));
const MccbPowerCanvas = lazy(() => import('../canvas/MccbPowerCanvas.jsx'));
const AcbLeftPanel = lazy(() => import('../panels/AcbLeftPanel.jsx'));
const AcbRightPanel = lazy(() => import('../panels/AcbRightPanel.jsx'));
const AcbPowerCanvas = lazy(() => import('../canvas/AcbPowerCanvas.jsx'));
const RelayLeftPanel = lazy(() => import('../panels/RelayLeftPanel.jsx'));
const RelayRightPanel = lazy(() => import('../panels/RelayRightPanel.jsx'));
const RelayPowerCanvas = lazy(() => import('../canvas/RelayPowerCanvas.jsx'));
const CableLeftPanel = lazy(() => import('../panels/CableLeftPanel.jsx'));
const CableRightPanel = lazy(() => import('../panels/CableRightPanel.jsx'));
const CablePowerCanvas = lazy(() => import('../canvas/CablePowerCanvas.jsx'));
const RcdLeftPanel = lazy(() => import('../panels/RcdLeftPanel.jsx'));
const RcdRightPanel = lazy(() => import('../panels/RcdRightPanel.jsx'));
const RcdPowerCanvas = lazy(() => import('../canvas/RcdPowerCanvas.jsx'));
const SelectivityLeftPanel = lazy(() => import('../panels/SelectivityLeftPanel.jsx'));
const SelectivityRightPanel = lazy(() => import('../panels/SelectivityRightPanel.jsx'));
const SelectivityCanvas = lazy(() => import('../canvas/SelectivityCanvas.jsx'));
const LoadflowLeftPanel = lazy(() => import('../panels/LoadflowLeftPanel.jsx'));
const LoadflowRightPanel = lazy(() => import('../panels/LoadflowRightPanel.jsx'));
const LoadflowCanvas = lazy(() => import('../canvas/LoadflowCanvas.jsx'));
const ShortCircuitLeftPanel = lazy(() => import('../panels/ShortCircuitLeftPanel.jsx'));
const ShortCircuitRightPanel = lazy(() => import('../panels/ShortCircuitRightPanel.jsx'));
const ShortCircuitCanvas = lazy(() => import('../canvas/ShortCircuitCanvas.jsx'));
const MotorLeftPanel = lazy(() => import('../panels/MotorLeftPanel.jsx'));
const MotorRightPanel = lazy(() => import('../panels/MotorRightPanel.jsx'));
const MotorCanvas = lazy(() => import('../canvas/MotorCanvas.jsx'));
const TransformerLeftPanel = lazy(() => import('../panels/TransformerLeftPanel.jsx'));
const TransformerRightPanel = lazy(() => import('../panels/TransformerRightPanel.jsx'));
const TransformerCanvas = lazy(() => import('../canvas/TransformerCanvas.jsx'));
const ArcFlashLeftPanel = lazy(() => import('../panels/ArcFlashLeftPanel.jsx'));
const ArcFlashRightPanel = lazy(() => import('../panels/ArcFlashRightPanel.jsx'));
const ArcFlashCanvas = lazy(() => import('../canvas/ArcFlashCanvas.jsx'));
const CertificatesPage = lazy(() => import('../certificates/CertificatesPage.jsx'));
const TemplatesPage = lazy(() => import('../templates/TemplatesPage.jsx'));
const StandardsPage = lazy(() => import('../standards/StandardsPage.jsx'));
const BlogPage = lazy(() => import('../blog/BlogPage.jsx'));
const LegalPage = lazy(() => import('./LegalPage.jsx'));
import BottomSheet from '../ui/BottomSheet.jsx';
import MobileDrawer from './MobileDrawer.jsx';
import TourGuide from '../ui/TourGuide.jsx';
import ShareModal from '../ui/ShareModal.jsx';
import QuizDrawer from '../quiz/QuizDrawer.jsx';
import SeoHead from '../ui/SeoHead.jsx';
import TccShareModal from '../ui/TccShareModal.jsx';
import LandscapeLabView from './LandscapeLabView.jsx';
import GlossaryBottomSheet from '../ui/GlossaryBottomSheet.jsx';
import ToastNotification from '../ui/ToastNotification.jsx';
import ShareScenarioButton from '../ui/ShareScenarioButton.jsx';
import CrawlerSemanticText from '../ui/CrawlerSemanticText.jsx';
import FirstVisitBanner from '../ui/FirstVisitBanner.jsx';
import { parseUrlLabState } from '../../utils/deepLink.js';
import { LABS_CONFIG, LAB_TIERS, getGroupedLabs } from '../../config/labs.config.js';
import LabPathStepper from '../navigation/LabPathStepper.jsx';
import { useQuizStore } from '../../store/useQuizStore.js';
import { useThemeStore } from '../../store/useThemeStore.js';
import { useStandardStore } from '../../store/useStandardStore.js';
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
  VolumeX,
  ExternalLink,
  ArrowLeft,
  Search,
  ShieldAlert,
  Cable,
  Radio,
  Network,
  Building2,
  Atom,
  Maximize2,
  Minimize2
} from 'lucide-react';

const LAB_ICON_MAP = {
  fuse: ShieldCheck,
  mcb: Cpu,
  rcd: ShieldAlert,
  cable: Cable,
  mccb: Sliders,
  motor: Gauge,
  selectivity: Layers,
  acb: Zap,
  'short-circuit': Zap,
  'load-flow': Activity,
  relay: Radio,
  transformer: Network,
  'arc-flash': Flame,
};

const LIVESIMULATORS_SUITES = [
  {
    name: 'Power Electronics Lab',
    tag: '8 Modules • IEEE 1547',
    url: 'https://livesimulators.com/lab/power-electronics-lab/',
    color: '#06b6d4',
    icon: Cpu,
  },
  {
    name: 'SafeOps UPS Lab',
    tag: 'Double-Conversion • IEEE 1100',
    url: 'https://livesimulators.com/lab/safeops-ups/',
    color: '#10b981',
    icon: ShieldCheck,
  },
  {
    name: 'ElectroLive Safety Lab',
    tag: '9 Modules • NFPA 70E',
    url: 'https://livesimulators.com/lab/electrolive-electrical-safety/',
    color: '#ef4444',
    icon: Flame,
  },
  {
    name: 'Mechanical Digital Twins',
    tag: '12 Modules • API / ASME',
    url: 'https://mech.livesimulators.com/',
    color: '#f59e0b',
    icon: Gauge,
  },
];

const LIVESIMULATORS_DEPARTMENTS = [
  { name: 'Electrical (EE-200)', url: 'https://livesimulators.com/department/electrical/', icon: Zap, color: '#06b6d4' },
  { name: 'Mechanical (ME-400)', url: 'https://livesimulators.com/department/mechanical/', icon: Cpu, color: '#f59e0b' },
  { name: 'Instrumentation (CS-300)', url: 'https://livesimulators.com/department/control/', icon: Sliders, color: '#10b981' },
  { name: 'Civil & Structural (CE-320)', url: 'https://livesimulators.com/department/civil/', icon: Building2, color: '#ec4899' },
  { name: 'Chemical Process (CH-250)', url: 'https://livesimulators.com/department/chemical/', icon: FlaskConical, color: '#8b5cf6' },
  { name: 'Semiconductor (PH-500)', url: 'https://livesimulators.com/department/physics/', icon: Atom, color: '#38bdf8' },
];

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
  const [suitesDropdownOpen, setSuitesDropdownOpen] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [tccShareModalOpen, setTccShareModalOpen] = useState(false);
  const [selectedBlogSlug, setSelectedBlogSlug] = useState(null);
  const [showTripSharePrompt, setShowTripSharePrompt] = useState(false);
  const [tourForceOpen, setTourForceOpen] = useState(false);
  const [quickSearchOpen, setQuickSearchOpen] = useState(false);
  const [quickSearchQuery, setQuickSearchQuery] = useState('');

  // Performance & Mobile Store
  const lowDataMode = usePerformanceStore((s) => s.lowDataMode);
  const toggleLowDataMode = usePerformanceStore((s) => s.toggleLowDataMode);

  // Mobile / PWA / Offline states
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showInstallBanner, setShowInstallBanner] = useState(false);
  const [isOffline, setIsOffline] = useState(typeof navigator !== 'undefined' ? !navigator.onLine : false);
  const [isLandscape, setIsLandscape] = useState(false);
  const [isBrowserFullscreen, setIsBrowserFullscreen] = useState(false);
  const labsCloseTimerRef = useRef(null);
  const suitesCloseTimerRef = useRef(null);

  useEffect(() => {
    const onFsChange = () => setIsBrowserFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleBrowserFullscreen = async () => {
    triggerHaptic();
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch (e) { }
  };

  // Detect if running inside livesimulators.com iframe (or ?embed=1) vs standalone
  const [isEmbedded] = useState(() => {
    if (typeof window === 'undefined') return false;
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('embed') === '1') return true;
      if (params.get('standalone') === '1') return false;
      return window.self !== window.top;
    } catch {
      return true;
    }
  });

  const dropdownRef = useRef(null);
  const suitesDropdownRef = useRef(null);
  const theme = useThemeStore((s) => s.theme);
  const toggleTheme = useThemeStore((s) => s.toggleTheme);
  const setTheme = useThemeStore((s) => s.setTheme);
  const standardRegion = useStandardStore((s) => s.standardRegion);
  const toggleStandardRegion = useStandardStore((s) => s.toggleStandardRegion);
  const isAudioMuted = useAudioStore((s) => s.isMuted);
  const toggleAudioMute = useAudioStore((s) => s.toggleMute);
  const setAudioMuted = useAudioStore((s) => s.setMuted);

  // Ctrl+K / Cmd+K Quick Lab Switcher & Parent LiveSimulators postMessage sync
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setQuickSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setQuickSearchOpen(false);
      }
    };

    const onMessage = (e) => {
      if (!e.data || typeof e.data !== 'object') return;
      const allowedOrigin =
        e.origin === window.location.origin ||
        e.origin === 'https://livesimulators.com' ||
        e.origin === 'https://www.livesimulators.com' ||
        e.origin.startsWith('http://localhost');
      if (!allowedOrigin) return;

      if (e.data.type === 'livesimulators:theme' && (e.data.theme === 'light' || e.data.theme === 'dark')) {
        setTheme(e.data.theme);
      } else if (e.data.type === 'livesimulators:audio' && typeof e.data.isMuted === 'boolean') {
        setAudioMuted(e.data.isMuted);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('message', onMessage);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('message', onMessage);
    };
  }, [setTheme, setAudioMuted]);

  // Free Haptics on tap using navigator.vibrate(10)
  const triggerHaptic = () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate(10);
      }
    } catch (e) { }
  };

  // Close desktop dropdowns on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDesktopDropdownOpen(false);
      }
      if (suitesDropdownRef.current && !suitesDropdownRef.current.contains(e.target)) {
        setSuitesDropdownOpen(false);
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
    } catch (e) { }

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
      // Only use compact drawer mode on small mobile landscape screens (< 1024px wide and <= 520px tall)
      const isLand = window.innerWidth < 1024 && window.innerWidth > window.innerHeight && window.innerHeight <= 520;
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
        try { localStorage.setItem('psl_install_dismissed', 'installed'); } catch (e) { }
      }
      setDeferredPrompt(null);
    } else {
      alert("To install Power Systems Lab:\n\n• On iOS (Safari): Tap the Share icon and choose 'Add to Home Screen'\n• On Android (Chrome): Tap the menu (⋮) and select 'Install app' or 'Add to Home screen'");
      setShowInstallBanner(false);
      try { localStorage.setItem('psl_install_dismissed', 'ios_prompted'); } catch (e) { }
    }
  };

  const handleDismissInstall = () => {
    triggerHaptic();
    setShowInstallBanner(false);
    try { localStorage.setItem('psl_install_dismissed', Date.now().toString()); } catch (e) { }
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

  // Track SPA route / lab navigation in Google Analytics (G-WX8V8HH57V)
  const gaInitialMountRef = useRef(true);
  useEffect(() => {
    if (gaInitialMountRef.current) {
      gaInitialMountRef.current = false;
      return;
    }
    if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
      window.gtag('event', 'page_view', {
        page_path: window.location.pathname + window.location.search,
        page_title: document.title
      });
    }
  }, [mobileNavTab, selectedBlogSlug]);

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
    if (tab === 'arcflash' || tab === 'arc-flash') cleanTab = 'arcflash_lab';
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
    if (tab === 'loadflow' || tab === 'load-flow') cleanTab = 'loadflow_lab';
    if (tab === 'shortcircuit' || tab === 'short-circuit') cleanTab = 'shortcircuit_lab';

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
    <div className="flex flex-col h-screen h-dvh w-full bg-[#080d16] text-slate-100 overflow-hidden overscroll-none">
      {/* Dynamic SEO Head and FAQ / Article Schema */}
      <SeoHead currentTab={mobileNavTab} articleSlug={selectedBlogSlug} />

      {/* Top Application Header — Standalone (LiveSimulators aligned) vs Embedded (Compact Workbench Bar) */}
      <header
        className={`${isEmbedded
            ? 'h-11 bg-[#060a13]/95 backdrop-blur-xl border-b border-white/[0.08]'
            : isHomeView
              ? 'h-14 bg-[#04070e]/90 backdrop-blur-2xl border-b border-white/[0.08] shadow-[0_1px_0_rgba(255,255,255,0.04),0_10px_30px_-12px_rgba(0,0,0,0.85)]'
              : 'h-12 bg-[#04070e]/95 backdrop-blur-2xl border-b border-white/[0.08] shadow-[0_1px_0_rgba(255,255,255,0.04)]'
          } flex items-center justify-between px-3 sm:px-5 z-30 shrink-0 pt-safe`}
      >
        {/* Left: Mobile Hamburger / Brand */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Mobile Hamburger Menu Button */}
          <button
            type="button"
            onClick={() => setMobileDrawerOpen(true)}
            className="md:hidden p-1.5 rounded-xl bg-white/[0.04] text-slate-300 hover:text-white border border-white/[0.1] cursor-pointer min-w-9 min-h-9 flex items-center justify-center active:scale-95 transition-transform"
            aria-label="Open Labs Menu"
          >
            <Menu className="w-5 h-5 text-cyan-400" />
          </button>

          {isEmbedded ? (
            /* Compact Suite Pill when embedded inside livesimulators.com */
            <button
              type="button"
              onClick={() => handleNavChange('home')}
              className="flex items-center gap-2 cursor-pointer group focus:outline-none min-w-0"
              title="Power Systems Lab Home"
            >
              <div className="w-7 h-7 rounded-lg bg-[#0a1220] border border-cyan-500/35 flex items-center justify-center text-cyan-400 group-hover:border-cyan-400 transition-colors shrink-0">
                <Zap className="w-3.5 h-3.5 text-cyan-400" />
              </div>
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="font-display font-bold text-xs sm:text-sm tracking-tight text-white truncate">
                  Power Systems Lab
                </span>
                <span className="text-[9px] font-mono uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/25 hidden xs:inline-block shrink-0">
                  {isHomeView ? `${TOTAL_LABS} Labs` : currentLabLabel}
                </span>
              </div>
            </button>
          ) : (
            /* Full LiveSimulators Brand Wordmark when opened standalone */
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              <div
                onClick={() => handleNavChange('home')}
                className="flex items-center gap-2.5 cursor-pointer group shrink-0"
              >
                <div className="w-8 h-8 rounded-lg bg-[#0a1220] border border-cyan-500/35 flex items-center justify-center text-cyan-400 group-hover:border-cyan-400 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition-all shrink-0">
                  <Activity className="w-4 h-4 text-cyan-400" />
                </div>
                <div className="flex flex-col leading-none">
                  <div className="flex items-center gap-1.5">
                    <span className="font-display text-sm sm:text-base font-extrabold tracking-tight text-white">
                      LIVE<span className="text-cyan-400">SIMULATORS</span>
                    </span>
                    <span className="text-[9px] font-mono uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/25 hidden sm:inline-block">
                      {isHomeView ? `Power Systems • ${TOTAL_LABS} Labs` : currentLabLabel}
                    </span>
                  </div>
                  <p className="text-[10px] font-mono tracking-[0.12em] uppercase text-slate-400 hidden 2xl:block mt-0.5">
                    {isSelectivityLab
                      ? 'Main Fuse (100A) → MCCB (63A) → MCB (16A) Coordination SLD'
                      : isMccbLab
                        ? 'MCCB Electronic LSI 4-Dial Tuning & TMD Trip Physics'
                        : isMcbLab
                          ? 'MCB Dual-Zone Physics & SLD Simulator'
                          : isFuseLab
                            ? 'High Voltage & Low Voltage Protection Lab'
                            : 'Power Systems & Protection Lab'}
                  </p>
                </div>
              </div>

              <a
                href="https://livesimulators.com/"
                target="_top"
                rel="noopener noreferrer"
                className="hidden 2xl:inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-mono text-slate-400 hover:text-cyan-300 hover:bg-white/[0.05] border border-white/[0.08] transition-colors shrink-0"
                title="Back to LiveSimulators.com"
              >
                <ArrowLeft className="w-3 h-3" />
                <span>Main Site</span>
              </a>
            </div>
          )}
        </div>

        {/* Desktop Navigation Tabs with Labs Mega Dropdown */}
        <nav className="hidden md:flex items-center gap-0.5 bg-white/[0.03] p-1 rounded-xl border border-white/[0.08] shrink-0" aria-label="Power Systems Lab Navigation">
          <button
            type="button"
            onClick={() => handleNavChange('home')}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer transition-all ${isHomeView
                ? 'bg-white/[0.09] text-white font-semibold shadow-sm'
                : 'text-slate-300 hover:text-white hover:bg-white/[0.05]'
              }`}
          >
            <Home className="w-3.5 h-3.5 text-cyan-400" />
            <span>Home</span>
          </button>

          {/* Mega Dropdown: Labs ▾ (Hover-Only 3-Column Tiered Grid) */}
          <div
            className="relative"
            ref={dropdownRef}
            onMouseEnter={() => {
              if (labsCloseTimerRef.current) clearTimeout(labsCloseTimerRef.current);
              if (suitesCloseTimerRef.current) clearTimeout(suitesCloseTimerRef.current);
              setDesktopDropdownOpen(true);
              setSuitesDropdownOpen(false);
            }}
            onMouseLeave={() => {
              labsCloseTimerRef.current = setTimeout(() => setDesktopDropdownOpen(false), 180);
            }}
          >
            <button
              type="button"
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer transition-all ${!isHomeView && !isStandardsView && !isBlogView && !isTemplatesView && !isCertificatesView
                  ? 'bg-white/[0.09] text-cyan-300 font-semibold border border-cyan-500/30'
                  : 'text-slate-300 hover:text-white hover:bg-white/[0.05]'
                }`}
            >
              <Grid className="w-3.5 h-3.5 text-cyan-400" />
              <span>Labs</span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/[0.07] text-slate-300 leading-none">
                {LABS_CONFIG.length}
              </span>
              <ChevronDown className={`w-3 h-3 opacity-70 transition-transform duration-150 ${desktopDropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* 3-Column Mega Dropdown Popup (with seamless pt-2 hover bridge) */}
            {desktopDropdownOpen && (
              <div className="absolute top-full left-0 pt-2 z-50">
              <div className="w-[min(92vw,840px)] bg-[#0d1017]/95 border border-[#232B40] rounded-2xl shadow-2xl p-4 backdrop-blur-xl max-h-[82vh] overflow-y-auto">
                <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-[#1E2538]">
                  <div className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-cyan-400" />
                    <span className="text-xs font-mono font-bold text-slate-200 uppercase tracking-wider">
                      Power Systems Learning Ladder ({LABS_CONFIG.length} Interactive Labs)
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950 px-2.5 py-0.5 rounded-full border border-emerald-800 font-bold">
                    {completedLabs.length}/{LABS_CONFIG.length} Completed
                  </span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                  {Object.entries(getGroupedLabs()).map(([tierKey, labs]) => {
                    const tier = LAB_TIERS[tierKey];
                    return (
                      <div key={tierKey} className="space-y-2">
                        <div className="flex items-center justify-between text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 px-1.5 pb-1 border-b border-white/[0.06]">
                          <span>{tier.title}</span>
                          <span className="text-[9px] text-slate-500">{labs.length} Labs</span>
                        </div>
                        <div className="space-y-1">
                          {labs.map((lab) => {
                            const normalizedTab = mobileNavTab.replace('_lab', '').replace('shortcircuit', 'short-circuit').replace('loadflow', 'load-flow').replace('arcflash', 'arc-flash');
                            const isCurrent = normalizedTab === lab.id;
                            const isDone = completedLabs.includes(lab.id);
                            const LabIcon = LAB_ICON_MAP[lab.id] || Zap;
                            return (
                              <button
                                key={lab.id}
                                type="button"
                                onClick={() => {
                                  handleNavChange(lab.id);
                                  setDesktopDropdownOpen(false);
                                }}
                                className={`w-full text-left px-2.5 py-2 rounded-xl flex items-center justify-between gap-2 transition-all cursor-pointer ${isCurrent
                                    ? 'bg-[#1C2336] border border-cyan-500/60 ring-1 ring-cyan-500/30'
                                    : 'hover:bg-[#151924] border border-transparent'
                                  }`}
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <span
                                    className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border border-white/[0.08]"
                                    style={{ backgroundColor: `${lab.color}18`, color: lab.color }}
                                  >
                                    <LabIcon className="w-3.5 h-3.5" />
                                  </span>
                                  <div className="min-w-0">
                                    <div className="text-xs font-mono font-bold text-slate-200 truncate">
                                      {lab.num} {lab.name}
                                    </div>
                                    <div className="text-[10px] font-mono text-slate-400 truncate">
                                      {lab.standard}
                                    </div>
                                  </div>
                                </div>

                                <div className="flex items-center gap-1 shrink-0 font-mono text-[10px]">
                                  {isDone && (
                                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                                  )}
                                  {isCurrent && (
                                    <span className="text-[9px] px-1.5 py-0.2 rounded bg-cyan-950 text-cyan-300 border border-cyan-800 font-bold">
                                      Active
                                    </span>
                                  )}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
              </div>
            )}
          </div>

          {/* All Simulators / LiveSimulators Ecosystem Dropdown (Hover-Only) */}
          <div
            className="relative"
            ref={suitesDropdownRef}
            onMouseEnter={() => {
              if (suitesCloseTimerRef.current) clearTimeout(suitesCloseTimerRef.current);
              if (labsCloseTimerRef.current) clearTimeout(labsCloseTimerRef.current);
              setSuitesDropdownOpen(true);
              setDesktopDropdownOpen(false);
            }}
            onMouseLeave={() => {
              suitesCloseTimerRef.current = setTimeout(() => setSuitesDropdownOpen(false), 180);
            }}
          >
            <button
              type="button"
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer transition-all ${suitesDropdownOpen
                  ? 'bg-white/[0.09] text-white font-semibold'
                  : 'text-slate-300 hover:text-white hover:bg-white/[0.05]'
                }`}
            >
              <FlaskConical className="w-3.5 h-3.5 text-emerald-400" />
              <span>Simulators</span>
              <ChevronDown className={`w-3 h-3 opacity-70 transition-transform duration-150 ${suitesDropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {suitesDropdownOpen && (
              <div className="absolute top-full left-0 pt-2 z-50">
              <div className="w-[min(92vw,580px)] bg-[#0d1017]/95 border border-[#232B40] rounded-2xl shadow-2xl p-4 backdrop-blur-xl max-h-[80vh] overflow-y-auto">
                <div className="flex items-center justify-between pb-2 mb-3 border-b border-[#1E2538]">
                  <span className="text-xs font-mono font-bold text-slate-200 uppercase tracking-wider">
                    LiveSimulators Platform Suites
                  </span>
                  <a
                    href="https://livesimulators.com/"
                    target="_top"
                    rel="noopener noreferrer"
                    className="text-[11px] font-mono text-cyan-400 hover:underline flex items-center gap-1"
                  >
                    <span>All 52+ Simulators</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Industrial Pro Suites */}
                  <div className="space-y-1.5">
                    <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 px-1">
                      Industrial Labs
                    </div>
                    {LIVESIMULATORS_SUITES.map((suite) => {
                      const SuiteIcon = suite.icon;
                      return (
                        <a
                          key={suite.name}
                          href={suite.url}
                          target="_top"
                          rel="noopener noreferrer"
                          className="px-2.5 py-2 rounded-xl hover:bg-[#151924] border border-transparent hover:border-white/[0.08] flex items-center justify-between gap-2 transition-all"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border border-white/[0.08]"
                              style={{ backgroundColor: `${suite.color}18`, color: suite.color }}
                            >
                              <SuiteIcon className="w-3.5 h-3.5" />
                            </span>
                            <div className="min-w-0">
                              <div className="text-xs font-semibold text-slate-200 truncate">{suite.name}</div>
                              <div className="text-[10px] font-mono text-slate-400 truncate">{suite.tag}</div>
                            </div>
                          </div>
                          <ExternalLink className="w-3 h-3 text-slate-500 shrink-0" />
                        </a>
                      );
                    })}
                  </div>

                  {/* 6 Engineering Departments */}
                  <div className="space-y-1.5">
                    <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 px-1">
                      Engineering Departments
                    </div>
                    {LIVESIMULATORS_DEPARTMENTS.map((dept) => {
                      const DeptIcon = dept.icon;
                      return (
                        <a
                          key={dept.name}
                          href={dept.url}
                          target="_top"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1.5 rounded-xl hover:bg-[#151924] border border-transparent hover:border-white/[0.08] flex items-center justify-between gap-2 transition-all"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <DeptIcon className="w-3.5 h-3.5 shrink-0" style={{ color: dept.color }} />
                            <span className="text-xs font-medium text-slate-300 truncate">{dept.name}</span>
                          </div>
                          <ExternalLink className="w-3 h-3 text-slate-500 shrink-0" />
                        </a>
                      );
                    })}
                  </div>
                </div>
              </div>
              </div>
            )}
          </div>

          {/* Standards (hidden below xl when inside a lab to keep header spacious) */}
          <button
            type="button"
            onClick={() => handleNavChange('standards')}
            className={`${!isHomeView ? 'hidden xl:flex' : 'flex'} items-center gap-1.5 px-2 py-1 rounded-lg text-xs font-medium cursor-pointer transition-all ${isStandardsView ? 'bg-white/[0.09] text-white font-semibold shadow-sm' : 'text-slate-300 hover:text-white hover:bg-white/[0.05]'
              }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
            <span>Standards</span>
          </button>

          {/* Blog (shown on Home or 2xl+) */}
          <button
            type="button"
            onClick={() => handleNavChange('blog')}
            className={`${!isHomeView ? 'hidden 2xl:flex' : 'flex'} items-center gap-1.5 px-2 py-1 rounded-lg text-xs font-medium cursor-pointer transition-all ${isBlogView ? 'bg-white/[0.09] text-white font-semibold shadow-sm' : 'text-slate-300 hover:text-white hover:bg-white/[0.05]'
              }`}
          >
            <BookOpen className="w-3.5 h-3.5 text-cyan-400" />
            <span>Blog</span>
          </button>

          {/* Guides / Templates (shown on Home or 2xl+) */}
          <button
            type="button"
            onClick={() => handleNavChange('templates')}
            className={`${!isHomeView ? 'hidden 2xl:flex' : 'flex'} items-center gap-1.5 px-2 py-1 rounded-lg text-xs font-medium cursor-pointer transition-all ${isTemplatesView ? 'bg-white/[0.09] text-white font-semibold shadow-sm' : 'text-slate-300 hover:text-white hover:bg-white/[0.05]'
              }`}
          >
            <Layers className="w-3.5 h-3.5 text-purple-400" />
            <span>Guides</span>
          </button>
        </nav>

        {/* Learning Progress Widget in Header */}
        <div
          onClick={() => handleNavChange('certificates')}
          className="hidden 2xl:flex items-center gap-2 bg-white/[0.03] px-2.5 py-1 rounded-xl border border-white/[0.08] hover:border-amber-500/40 shrink-0 cursor-pointer transition-all"
          title="Click to view Certification Track"
        >
          {/* Progress Bar & Counter */}
          <div className="flex flex-col gap-0.5 min-w-17.5 sm:min-w-27.5">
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
                className="h-full bg-linear-to-r from-[#5B8DEF] via-emerald-400 to-teal-300 rounded-full transition-all duration-500"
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

        {/* Integrated Compact Lab Stepper inside Header (saves full sub-header row height) */}
        {!isHomeView && !isStandardsView && !isBlogView && !isTemplatesView && !isCertificatesView && (
          <LabPathStepper
            inline
            activeLabId={
              isFuseLab ? 'fuse' :
                isMcbLab ? 'mcb' :
                  isRcdLab ? 'rcd' :
                    isCableLab ? 'cable' :
                      isMccbLab ? 'mccb' :
                        isMotorLab ? 'motor' :
                          isSelectivityLab ? 'selectivity' :
                            isAcbLab ? 'acb' :
                              isShortcircuitLab ? 'short-circuit' :
                                isLoadflowLab ? 'load-flow' :
                                  isRelayLab ? 'relay' :
                                    isTransformerLab ? 'transformer' :
                                      isArcflashLab ? 'arc-flash' : null
            }
          />
        )}

        {/* Desktop Header Badges & Actions (Clean SaaS Spacing, Zero Clipping) */}
        <div className="hidden md:flex items-center gap-1.5 shrink-0">
          {/* Quick Lab Switcher (Ctrl+K) */}
          <button
            type="button"
            onClick={() => {
              setQuickSearchQuery('');
              setQuickSearchOpen(true);
            }}
            className="flex items-center gap-1 px-2 py-1 rounded-xl bg-white/[0.04] text-slate-300 hover:text-white border border-white/[0.08] hover:border-cyan-500/40 text-xs font-mono cursor-pointer transition-all"
            title="Quick Jump to Lab (Ctrl+K)"
            aria-label="Quick Jump to Lab"
          >
            <Search className="w-3.5 h-3.5 text-cyan-400" />
            <kbd className="hidden xl:inline-block px-1 py-0.2 text-[10px] rounded bg-white/[0.06] border border-white/[0.1] text-slate-400">
              ⌘K
            </kbd>
          </button>
          {/* Low Data Mode Toggle (Compact Icon-First Button) */}
          <button
            type="button"
            onClick={() => {
              triggerHaptic();
              toggleLowDataMode();
            }}
            className={`flex items-center gap-1 px-2 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer transition-all active:scale-95 ${lowDataMode
                ? 'bg-emerald-950/90 text-emerald-300 border-emerald-500/60 shadow-sm shadow-emerald-950/50 ring-1 ring-emerald-400/30 font-bold'
                : 'bg-[#080A0F] text-slate-300 hover:text-white border-[#1E2538] hover:border-slate-600'
              }`}
            title={lowDataMode ? "Low-Data Mode ON (Animations disabled, 15 FPS)" : "Switch to Low-Data Mode (15 FPS, Saves Battery)"}
          >
            <Gauge className={`w-3.5 h-3.5 ${lowDataMode ? 'text-emerald-400' : 'text-slate-400'}`} />
            <span className="hidden 2xl:inline">{lowDataMode ? '15 FPS' : 'Eco'}</span>
          </button>

          {isFuseLab && (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#080A0F] border border-[#1E2538] text-[11px] font-mono">
              <span className={`w-2 h-2 rounded-full ${fuseState === 'CLEARED' ? 'bg-red-500 animate-ping' : fuseState === 'ARCING' ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400'}`} />
              <span className="text-slate-300">
                {fuseState === 'CLEARED' ? 'Cleared' : fuseState === 'ARCING' ? 'Arcing' : 'Closed'}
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

          {/* Distinct Top Quiz Button (replaces bottom floating Quiz bar) */}
          {!isHomeView && !isCertificatesView && (
            <button
              type="button"
              onClick={() => {
                triggerHaptic();
                useQuizStore.getState().openQuiz(mobileNavTab);
              }}
              className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-linear-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white border border-emerald-400/50 text-xs font-bold shadow-md cursor-pointer transition-all active:scale-95 shrink-0"
              title="Take 10-MCQ Lab Quiz & Earn Certificate"
            >
              <Award className="w-3.5 h-3.5 text-amber-300" />
              <span>Quiz</span>
            </button>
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

          {/* Physics Sound Mute / Unmute Toggle */}
          <button
            type="button"
            onClick={() => {
              triggerHaptic();
              toggleAudioMute();
            }}
            className={`p-2 rounded-xl bg-[#080A0F] border border-[#1E2538] hover:border-slate-600 text-xs cursor-pointer transition-all active:scale-95 min-w-9 min-h-9 flex items-center justify-center ${isAudioMuted ? 'text-slate-500' : 'text-cyan-400'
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

          {/* Global IEC 50Hz / IEEE 60Hz Regional Standard Toggle */}
          <button
            type="button"
            onClick={() => {
              triggerHaptic();
              toggleStandardRegion();
            }}
            className={`px-2 py-1 rounded-xl border text-[11px] font-mono font-bold cursor-pointer transition-all active:scale-95 ${
              standardRegion === 'IEEE'
                ? 'bg-indigo-950/90 text-indigo-300 border-indigo-500/50'
                : 'bg-[#080A0F] text-cyan-300 border-[#1E2538] hover:border-cyan-500/40'
            }`}
            title="Switch between IEC (50 Hz / Metric) and IEEE/NEC (60 Hz)"
          >
            {standardRegion === 'IEEE' ? 'IEEE 60Hz' : 'IEC 50Hz'}
          </button>

          {/* Dark / Light Mode Toggle Button */}
          <button
            type="button"
            onClick={toggleTheme}
            className="p-1.5 rounded-xl bg-white/[0.04] text-slate-300 hover:text-white border border-white/[0.08] hover:border-white/[0.2] text-xs cursor-pointer transition-all active:scale-95 min-w-8.5 min-h-8.5 flex items-center justify-center"
            title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
            aria-label="Toggle Theme"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-blue-400" />
            )}
          </button>

          {/* Enter / Exit Fullscreen Button (All Simulators) */}
          <button
            type="button"
            onClick={toggleBrowserFullscreen}
            className="flex items-center gap-1 px-2 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] text-slate-300 hover:text-cyan-300 border border-white/[0.08] hover:border-cyan-500/40 text-[11px] font-mono font-semibold cursor-pointer transition-all active:scale-95 min-h-8.5"
            title={isBrowserFullscreen ? 'Exit Fullscreen (Esc)' : 'Enter Fullscreen Mode'}
            aria-label={isBrowserFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
          >
            {isBrowserFullscreen ? (
              <Minimize2 className="w-3.5 h-3.5 text-cyan-400" />
            ) : (
              <Maximize2 className="w-3.5 h-3.5 text-cyan-400" />
            )}
            <span className="hidden xl:inline">{isBrowserFullscreen ? 'Exit' : 'Fullscreen'}</span>
          </button>

          {/* Pop-out to Standalone Tab when inside livesimulators.com iframe */}
          {isEmbedded && (
            <a
              href={typeof window !== 'undefined' ? window.location.pathname + window.location.search.replace(/[?&]embed=1/, '') : '/'}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 px-2 py-1.5 rounded-xl bg-cyan-500/10 text-cyan-300 hover:bg-cyan-500/20 border border-cyan-500/30 text-[11px] font-mono font-semibold transition-colors"
              title="Open in New Standalone Tab"
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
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
            className={`p-2 rounded-xl border cursor-pointer min-w-9.5 min-h-9.5 flex items-center justify-center active:scale-95 transition-all ${isAudioMuted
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
            className={`p-2 rounded-xl border cursor-pointer min-w-9.5 min-h-9.5 flex items-center justify-center active:scale-95 transition-all ${lowDataMode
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
            className="flex items-center gap-1 px-2.5 py-1.5 min-h-9.5 bg-[#181D2C] text-[#5B8DEF] rounded-xl text-xs font-bold border border-[#2B354F] cursor-pointer active:scale-95 shadow-sm"
            aria-label="View Active Labs"
          >
            <Grid className="w-3.5 h-3.5" />
            <span>Labs</span>
          </button>

          {/* Mobile Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 rounded-xl bg-[#181D2C] text-slate-300 border border-[#2B354F] cursor-pointer min-w-9.5 min-h-9.5 flex items-center justify-center active:scale-95"
            aria-label="Toggle Theme"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-blue-400" />
            )}
          </button>

          {/* Mobile Fullscreen Toggle */}
          <button
            type="button"
            onClick={toggleBrowserFullscreen}
            className="p-2 rounded-xl bg-[#181D2C] text-cyan-400 border border-[#2B354F] cursor-pointer min-w-9.5 min-h-9.5 flex items-center justify-center active:scale-95"
            aria-label={isBrowserFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
            title={isBrowserFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
          >
            {isBrowserFullscreen ? (
              <Minimize2 className="w-4 h-4" />
            ) : (
              <Maximize2 className="w-4 h-4" />
            )}
          </button>

          {!isHomeView && (
            <>
              <button
                type="button"
                onClick={() => setShareModalOpen(true)}
                className="p-2 rounded-xl bg-[#1a2133] text-blue-300 border border-blue-800/40 cursor-pointer min-w-9.5 min-h-9.5 flex items-center justify-center active:scale-95"
                aria-label="Share Results"
                title="Share Results"
              >
                <Share2 className="w-4 h-4 text-[#5B8DEF]" />
              </button>

              <button
                type="button"
                onClick={() => setMobileSheetOpen(true)}
                className="flex items-center gap-1 px-2.5 py-1.5 min-h-9.5 bg-[#1a2133] text-blue-300 rounded-xl text-xs font-semibold border border-blue-800/40 cursor-pointer active:scale-95 shadow-sm"
              >
                <Sliders className="w-3.5 h-3.5 text-[#5B8DEF]" />
                <span>Controls</span>
              </button>

              <button
                type="button"
                onClick={() => setMobileRightSheetOpen(true)}
                className="flex items-center gap-1 px-2.5 py-1.5 min-h-9.5 bg-[#1e2538] text-slate-200 rounded-xl text-xs font-semibold border border-[#2B354F] cursor-pointer active:scale-95 shadow-sm"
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
        <div className="w-full bg-linear-to-r from-blue-950 via-[#111827] to-indigo-950 border-b border-blue-500/40 px-3 sm:px-4 py-2 sm:py-2.5 shadow-xl flex items-center justify-between gap-3 z-30 shrink-0">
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
      <Suspense
        fallback={
          <div className="flex-1 h-full flex flex-col items-center justify-center gap-3 bg-[#080d16] text-slate-300">
            <div className="w-8 h-8 rounded-full border-2 border-cyan-500/30 border-t-cyan-400 animate-spin" />
            <span className="text-xs font-mono text-slate-400">Loading simulation workbench...</span>
          </div>
        }
      >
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
                className="flex-1 min-h-12 bg-linear-to-r from-red-600 via-amber-600 to-red-700 active:from-red-700 active:to-amber-800 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-red-950/60 cursor-pointer"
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
                className="flex-1 min-h-12 bg-linear-to-r from-amber-600 via-indigo-600 to-amber-700 active:from-amber-700 active:to-indigo-800 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-amber-950/60 cursor-pointer"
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
                className="flex-1 min-h-12 bg-linear-to-r from-amber-600 via-rose-600 to-amber-700 active:from-amber-700 active:to-rose-800 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-amber-950/60 cursor-pointer"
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
                className="flex-1 min-h-12 bg-linear-to-r from-red-600 to-red-700 active:from-red-700 active:to-red-800 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-red-950/60 cursor-pointer"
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
                className="flex-1 min-h-12 bg-linear-to-r from-red-600 to-red-700 active:from-red-700 active:to-red-800 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-red-950/60 cursor-pointer"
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
                className="flex-1 min-h-12 bg-linear-to-r from-red-600 to-red-700 active:from-red-700 active:to-red-800 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-red-950/60 cursor-pointer"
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
                className="flex-1 min-h-12 bg-linear-to-r from-red-600 to-rose-700 active:from-red-700 active:to-rose-800 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-red-950/60 cursor-pointer"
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
                className="flex-1 min-h-12 bg-linear-to-r from-indigo-600 to-purple-700 active:from-indigo-700 active:to-purple-800 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-indigo-950/60 cursor-pointer"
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
                className="flex-1 min-h-12 bg-linear-to-r from-blue-600 to-emerald-700 active:from-blue-700 active:to-emerald-800 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-blue-950/60 cursor-pointer"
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
                className="flex-1 min-h-12 bg-linear-to-r from-red-600 via-rose-600 to-red-700 active:from-red-700 active:to-rose-800 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-red-950/60 cursor-pointer"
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
                className="flex-1 min-h-12 bg-linear-to-r from-amber-600 via-rose-600 to-amber-700 active:from-amber-700 active:to-rose-800 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-amber-950/60 cursor-pointer"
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
                className="flex-1 min-h-12 bg-linear-to-r from-cyan-600 via-indigo-600 to-cyan-700 active:from-cyan-700 active:to-indigo-800 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-cyan-950/60 cursor-pointer"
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
                className="flex-1 min-h-12 bg-linear-to-r from-red-600 to-red-700 active:from-red-700 active:to-red-800 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-red-950/60 cursor-pointer"
              >
                <Zap className="w-4 h-4 text-yellow-300" />
                <span>Selectivity Setup &amp; Inject</span>
                <ChevronUp className="w-4 h-4 ml-1 opacity-75" />
              </button>
            }
          />
        )}
      </Suspense>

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
                className={`w-full p-3.5 rounded-2xl border text-left flex items-center justify-between transition-all cursor-pointer min-h-18 ${isSelected
                    ? 'bg-linear-to-r from-[#18233C] to-[#141C30] border-[#5B8DEF] ring-1 ring-[#5B8DEF]/60 shadow-lg'
                    : 'bg-[#131622] border-[#1E2538] hover:border-slate-600 text-slate-300'
                  }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-11 h-11 rounded-xl bg-linear-to-tr ${lab.color} flex items-center justify-center text-white shrink-0 shadow-md`}>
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
          className="md:hidden w-full px-3 py-2 bg-linear-to-r from-[#0F172A] via-[#1E293B] to-[#0F172A] border-t border-[#334155] shadow-lg flex items-center justify-between text-xs cursor-pointer active:brightness-125 transition-all z-20 shrink-0"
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
      <nav className="md:hidden h-16 min-h-16 bg-[#10131C]/95 backdrop-blur-xl border-t border-[#1E2538] flex items-center justify-around px-2 shrink-0 z-30 pb-safe shadow-2xl">
        {/* 1. Home */}
        <button
          type="button"
          onClick={() => handleNavChange('home')}
          className={`flex flex-col items-center justify-center min-w-12 flex-1 h-14 min-h-12 cursor-pointer transition-all active:scale-90 ${isHomeView ? 'text-[#5B8DEF] font-bold' : 'text-slate-400 hover:text-slate-200'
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
          className={`flex flex-col items-center justify-center min-w-12 flex-1 h-14 min-h-12 cursor-pointer transition-all active:scale-90 ${mobileLabsSheetOpen || (!isHomeView && !isFuseLab && !isSelectivityLab && !isCertificatesView && !isStandardsView && !isTemplatesView)
              ? 'text-[#5B8DEF] font-bold'
              : 'text-slate-400 hover:text-slate-200'
            }`}
          aria-label="Labs"
        >
          <Grid className={`w-5 h-5 mb-0.5 ${mobileLabsSheetOpen || (!isHomeView && !isFuseLab && !isSelectivityLab && !isCertificatesView && !isStandardsView && !isTemplatesView)
              ? 'text-[#5B8DEF]'
              : 'text-slate-400'
            }`} />
          <span className="text-[10px] font-bold">Labs</span>
        </button>

        {/* 3. Fuse */}
        <button
          type="button"
          onClick={() => handleNavChange('fuse_lab')}
          className={`flex flex-col items-center justify-center min-w-12 flex-1 h-14 min-h-12 cursor-pointer transition-all active:scale-90 ${isFuseLab ? 'text-emerald-400 font-bold' : 'text-slate-400 hover:text-slate-200'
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
          className={`flex flex-col items-center justify-center min-w-12 flex-1 h-14 min-h-12 cursor-pointer transition-all active:scale-90 ${isSelectivityLab ? 'text-purple-400 font-bold' : 'text-slate-400 hover:text-slate-200'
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
          className={`flex flex-col items-center justify-center min-w-12 flex-1 h-14 min-h-12 cursor-pointer transition-all active:scale-90 ${mobileDrawerOpen || isCertificatesView || isStandardsView || isTemplatesView
              ? 'text-amber-400 font-bold'
              : 'text-slate-400 hover:text-slate-200'
            }`}
          aria-label="More"
        >
          <MoreHorizontal className={`w-5 h-5 mb-0.5 ${mobileDrawerOpen || isCertificatesView || isStandardsView || isTemplatesView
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
            className="px-4 py-2.5 rounded-2xl bg-linear-to-r from-emerald-600 via-blue-600 to-indigo-600 hover:from-emerald-500 hover:to-blue-500 text-white font-bold text-xs sm:text-sm font-mono shadow-2xl shadow-emerald-950/80 border border-emerald-300/50 flex items-center gap-2.5 cursor-pointer active:scale-95 transition-all"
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
            <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-linear-to-r from-amber-500 via-amber-400 to-yellow-300 text-slate-950 font-mono font-black text-xs sm:text-sm shadow-2xl shadow-amber-500/50 border border-amber-200">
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

      {/* Quick Lab Switcher Modal (Ctrl+K / Cmd+K) */}
      {quickSearchOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-start justify-center pt-16 sm:pt-24 px-4"
          onClick={() => setQuickSearchOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-[#0d1017] border border-white/[0.12] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2.5 px-4 py-3 border-b border-white/[0.08]">
              <Search className="w-4 h-4 text-cyan-400 shrink-0" />
              <input
                type="text"
                autoFocus
                value={quickSearchQuery}
                onChange={(e) => setQuickSearchQuery(e.target.value)}
                placeholder="Jump to a Power Systems lab, standard, or guide..."
                className="w-full bg-transparent text-sm text-white placeholder-slate-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setQuickSearchOpen(false)}
                className="px-1.5 py-0.5 rounded text-[10px] font-mono text-slate-400 bg-white/[0.06] border border-white/[0.1] cursor-pointer"
              >
                ESC
              </button>
            </div>
            <div className="max-h-80 overflow-y-auto p-2 space-y-1">
              {LABS_CONFIG.filter((lab) => {
                const q = quickSearchQuery.trim().toLowerCase();
                if (!q) return true;
                return (
                  lab.name.toLowerCase().includes(q) ||
                  lab.shortName.toLowerCase().includes(q) ||
                  lab.description.toLowerCase().includes(q)
                );
              }).map((lab) => {
                const LabIcon = LAB_ICON_MAP[lab.id] || Zap;
                return (
                  <button
                    key={lab.id}
                    type="button"
                    onClick={() => {
                      handleNavChange(lab.id);
                      setQuickSearchOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-white/[0.06] flex items-center justify-between gap-3 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border border-white/[0.08]"
                        style={{ backgroundColor: `${lab.color}18`, color: lab.color }}
                      >
                        <LabIcon className="w-3.5 h-3.5" />
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-mono font-bold text-white truncate">
                          {lab.num} {lab.name}
                        </div>
                        <div className="text-[11px] text-slate-400 truncate">
                          {lab.standard ? `${lab.standard} • ` : ''}{lab.description}
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* First Visit Educational Disclaimer Banner (suppressed when embedded inside livesimulators.com) */}
      {!isEmbedded && <FirstVisitBanner onViewTerms={() => handleNavChange('standards')} />}
    </div>
  );
}

