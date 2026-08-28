import React from 'react';
import { useGlossaryStore } from '../../store/useGlossaryStore.js';

/**
 * GlossaryTerm: Renders an engineering term with a subtle dotted underline.
 * Tapping opens the Glossary BottomSheet.
 */
export default function GlossaryTerm({ term, children, className = '' }) {
  const openGlossary = useGlossaryStore((s) => s.openGlossary);
  const termKey = term || (typeof children === 'string' ? children : '');

  const handleClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    openGlossary(termKey);
  };

  return (
    <span
      role="button"
      tabIndex={0}
      onClick={handleClick}
      onKeyDown={(e) => e.key === 'Enter' && handleClick(e)}
      className={`inline font-semibold text-blue-300 hover:text-blue-200 border-b-2 border-dotted border-blue-400/80 hover:border-blue-300 transition-colors cursor-pointer active:scale-98 select-text ${className}`}
      title={`Glossary definition: ${termKey}`}
    >
      {children || term}
    </span>
  );
}
