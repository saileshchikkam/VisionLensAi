import React from 'react';
import { Loader2 } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { GlassCard } from '../ui/GlassCard';
interface MLAnalysisPanelProps { isAnalyzing: boolean; onAnalysisComplete: () => void }
export const MLAnalysisPanel: React.FC<MLAnalysisPanelProps> = ({isAnalyzing}) => {
  const { themeTokens } = useTheme();
  if (!isAnalyzing) return null;
  return <GlassCard padding="lg"><div role="status" className="flex items-center gap-3"><Loader2 className={`w-5 h-5 animate-spin ${themeTokens.accentText}`} /><div><h3 className={`font-bold ${themeTokens.textPrimary}`}>Computing image metrics</h3><p className={`text-xs ${themeTokens.textMuted}`}>Decoding pixels and calculating Canvas statistics. AI classification is a separate optional step.</p></div></div></GlassCard>;
};
