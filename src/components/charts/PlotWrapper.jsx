import React, { useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { usePerformanceStore } from '../../store/usePerformanceStore.js';
import { useThemeStore } from '../../store/useThemeStore.js';

let plotlyModulePromise = null;
function getPlotly() {
  if (!plotlyModulePromise) {
    plotlyModulePromise = import('plotly.js-dist-min').then((mod) => mod.default || mod);
  }
  return plotlyModulePromise;
}

export default function PlotWrapper({ data = [], layout = {}, config = {}, style, className = '' }) {
  const containerRef = useRef(null);
  const [isMobile, setIsMobile] = useState(false);
  const [plotlyLoaded, setPlotlyLoaded] = useState(false);
  const lowDataMode = usePerformanceStore((s) => s.lowDataMode);
  const theme = useThemeStore((s) => s.theme);
  const isLight = theme === 'light';

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    let isMounted = true;
    getPlotly().then(() => {
      if (isMounted) {
        setPlotlyLoaded(true);
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!containerRef.current || !plotlyLoaded) return;

    let PlotlyInstance = null;
    let resizeObserver = null;

    getPlotly().then((Plotly) => {
      if (!containerRef.current) return;
      PlotlyInstance = Plotly;

      // Mobile, Low-Data & Light/Dark Theme chart adaptations
      const themeOverrides = isLight
        ? {
            paper_bgcolor: '#FFFFFF',
            plot_bgcolor: '#F8FAFC',
            font: { ...(layout.font || {}), color: '#0F172A' },
            title: layout.title
              ? { ...layout.title, font: { ...(layout.title.font || {}), color: '#0F172A' } }
              : undefined,
            xaxis: layout.xaxis
              ? {
                  ...layout.xaxis,
                  gridcolor: '#E2E8F0',
                  zerolinecolor: '#CBD5E1',
                  tickfont: { ...(layout.xaxis.tickfont || {}), color: '#475569' }
                }
              : undefined,
            yaxis: layout.yaxis
              ? {
                  ...layout.yaxis,
                  gridcolor: '#E2E8F0',
                  zerolinecolor: '#CBD5E1',
                  tickfont: { ...(layout.yaxis.tickfont || {}), color: '#475569' }
                }
              : undefined
          }
        : {};

      const adaptedLayout = {
        margin: { t: 30, r: 20, l: 45, b: 35, pad: 2 },
        dragmode: isMobile ? false : (layout.dragmode || 'zoom'),
        hovermode: lowDataMode ? false : 'closest',
        transition: lowDataMode ? { duration: 0 } : (layout.transition || { duration: 250 }),
        frame: lowDataMode ? { duration: 0, redraw: false } : undefined,
        ...layout,
        ...themeOverrides
      };

      const defaultConfig = {
        responsive: true,
        displayModeBar: false, // Clean mobile presentation without cluttering toolbar
        displaylogo: false,
        scrollZoom: false,
        staticPlot: lowDataMode ? false : false,
        modeBarButtonsToRemove: ['lasso2d', 'select2d', 'autoScale2d'],
        ...config
      };

      try {
        Plotly.react(containerRef.current, data || [], adaptedLayout, defaultConfig);
      } catch (err) {
        console.warn('Plotly render error:', err);
      }

      const handleResize = () => {
        if (containerRef.current && containerRef.current.clientWidth > 0) {
          try {
            Plotly.Plots.resize(containerRef.current);
          } catch (e) {
            // ignore resize race during container transition
          }
        }
      };

      resizeObserver = new ResizeObserver(() => {
        handleResize();
      });

      resizeObserver.observe(containerRef.current);
      window.addEventListener('resize', handleResize);
    });

    return () => {
      if (resizeObserver) resizeObserver.disconnect();
      window.removeEventListener('resize', () => {});
      if (containerRef.current && PlotlyInstance) {
        try {
          PlotlyInstance.purge(containerRef.current);
        } catch (e) {
          // ignore purge errors
        }
      }
    };
  }, [data, layout, config, isMobile, plotlyLoaded, lowDataMode, isLight]);

  return (
    <div className="relative w-full h-full min-h-[200px] flex items-center justify-center">
      {!plotlyLoaded && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0d1017] rounded-xl border border-[#1E2538] text-slate-400 gap-2 z-10">
          <Loader2 className="w-5 h-5 text-[#5B8DEF] animate-spin" />
          <span className="text-[11px] font-mono">Loading Interactive Waveform Engine...</span>
        </div>
      )}
      <div 
        ref={containerRef} 
        style={style} 
        className={`w-full min-h-[200px] h-[200px] sm:h-[280px] md:h-full select-none ${className}`} 
      />
    </div>
  );
}
