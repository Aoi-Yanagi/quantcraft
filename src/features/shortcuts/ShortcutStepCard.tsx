import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, ChevronRight, Eye, EyeOff, RotateCcw, Sparkles } from 'lucide-react';
import type { ShortcutItem } from '../../data/curriculum';
import { generatePracticeQuestion, type GeneratedPracticeQuestion } from '../../lib/apiClient';
import { SPRINGS } from '../../animations/springs';

interface ShortcutStepCardProps {
  shortcut: ShortcutItem;
  mastered: boolean;
  onToggleMastered: () => void;
}

/**
 * Interactive Shortcut Card with progressive step-by-step expansion
 * ("Expand Step 1 / Next Step" + "Show All Steps" / "Hide Steps")
 * and live procedural question generation linked to the backend engine.
 */
export function ShortcutStepCard({
  shortcut,
  mastered,
  onToggleMastered,
}: ShortcutStepCardProps) {
  const [revealedCount, setRevealedCount] = useState(0);
  const [generated, setGenerated] = useState<GeneratedPracticeQuestion | null>(null);
  const [loadingGen, setLoadingGen] = useState(false);

  const activeQuestion = generated?.question ?? shortcut.exampleQuestion;
  const activeSteps = generated?.steps ?? shortcut.exampleSteps;
  const totalSteps = activeSteps.length;
  const allRevealed = revealedCount >= totalSteps;
  const progressPct = totalSteps > 0 ? Math.round((revealedCount / totalSteps) * 100) : 0;

  const handleNextStep = () => {
    setRevealedCount((c) => Math.min(totalSteps, c + 1));
  };

  const handleToggleAll = () => {
    setRevealedCount((c) => (c >= totalSteps ? 0 : totalSteps));
  };

  const handleGenerateSimilar = async () => {
    setLoadingGen(true);
    try {
      const nextQ = await generatePracticeQuestion(shortcut.generatorKey ?? 'di_percent_change');
      setGenerated(nextQ);
      setRevealedCount(0);
    } finally {
      setLoadingGen(false);
    }
  };

  return (
    <motion.article
      layout
      transition={SPRINGS.standardUI}
      style={{ borderRadius: 20 }}
      className="glass-base p-4 sm:p-5 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="font-bold text-sm sm:text-[15px]">{shortcut.title}</div>
          <div
            className="text-[11px] font-mono tabular-nums-strict mt-0.5"
            style={{ color: 'var(--accent-primary)' }}
          >
            {shortcut.tradTime} → {shortcut.fastTime}
          </div>
        </div>
        <motion.button
          type="button"
          whileTap={{ scale: 0.96 }}
          transition={SPRINGS.quickControl}
          onClick={onToggleMastered}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold glass-micro cursor-pointer"
          style={{ color: mastered ? 'var(--accent-success)' : 'var(--ink-primary)' }}
        >
          {mastered && <Check className="w-3.5 h-3.5" />}
          <span>{mastered ? 'Mastered' : 'Mark Mastered'}</span>
        </motion.button>
      </div>

      <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
        <strong className="text-[var(--ink-primary)]">Exam Cue:</strong> {shortcut.cue}
      </p>

      <div className="rounded-2xl glass-micro p-3 text-xs leading-relaxed">
        <strong className="text-[var(--ink-primary)]">Shortcut Rule:</strong> {shortcut.rule}
      </div>

      <div className="rounded-2xl bg-[var(--glass-well)] p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono uppercase tracking-wide text-[var(--ink-secondary)]">
              {generated ? 'Generated Practice Q' : 'Worked Example'}
            </span>
            {generated && (
              <button
                type="button"
                onClick={() => {
                  setGenerated(null);
                  setRevealedCount(0);
                }}
                className="text-[10px] font-mono underline text-[var(--ink-secondary)] cursor-pointer"
              >
                Original
              </button>
            )}
          </div>
          <span className="text-[11px] font-mono tabular-nums-strict text-[var(--ink-secondary)]">
            {revealedCount} / {totalSteps} steps shown
          </span>
        </div>

        <div className="text-xs sm:text-[13px] font-semibold leading-relaxed">{activeQuestion}</div>

        {/* Step progress bar */}
        <div className="h-1.5 w-full rounded-full bg-[var(--glass-well)] overflow-hidden">
          <motion.div
            className="h-full rounded-full"
            style={{
              background: 'linear-gradient(90deg, var(--accent-primary), var(--accent-secondary))',
            }}
            initial={false}
            animate={{ width: `${progressPct}%` }}
            transition={SPRINGS.standardUI}
          />
        </div>

        {/* Progressive step-by-step expansion list */}
        <AnimatePresence initial={false}>
          {revealedCount > 0 && (
            <motion.ol
              layout
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-2 pt-0.5"
            >
              {activeSteps.slice(0, revealedCount).map((step, index) => (
                <motion.li
                  key={`${shortcut.id}-${generated ? 'gen' : 'base'}-step-${index}`}
                  layout
                  initial={{ opacity: 0, y: 8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.98 }}
                  transition={SPRINGS.standardUI}
                  className="flex items-start gap-2.5 rounded-xl glass-micro px-3 py-2.5 text-xs leading-relaxed"
                >
                  <span
                    className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-mono font-bold shrink-0 mt-0.5"
                    style={{
                      backgroundColor: 'var(--active-pill)',
                      color: 'var(--accent-primary)',
                    }}
                  >
                    {index + 1}
                  </span>
                  <span className="text-[var(--ink-primary)]">{step}</span>
                </motion.li>
              ))}
            </motion.ol>
          )}
        </AnimatePresence>

        {/* Action controls: Step-by-Step + Show All Steps + Generate Similar Q */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {!allRevealed ? (
            <motion.button
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.97 }}
              transition={SPRINGS.quickControl}
              onClick={handleNextStep}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer"
              style={{
                backgroundColor: 'var(--active-pill)',
                color: 'var(--accent-primary)',
              }}
            >
              <span>
                {revealedCount === 0
                  ? 'Expand Step 1'
                  : `Next Step (${revealedCount + 1}/${totalSteps})`}
              </span>
              <ChevronRight className="w-3.5 h-3.5" />
            </motion.button>
          ) : (
            <motion.button
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.97 }}
              transition={SPRINGS.quickControl}
              onClick={() => setRevealedCount(0)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold glass-micro text-[var(--ink-secondary)] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Steps</span>
            </motion.button>
          )}

          <motion.button
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.97 }}
            transition={SPRINGS.quickControl}
            onClick={handleToggleAll}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold glass-micro text-[var(--ink-primary)] cursor-pointer"
          >
            {allRevealed ? (
              <>
                <EyeOff className="w-3.5 h-3.5" />
                <span>Hide Steps</span>
              </>
            ) : (
              <>
                <Eye className="w-3.5 h-3.5" />
                <span>Show All Steps</span>
              </>
            )}
          </motion.button>

          <motion.button
            type="button"
            disabled={loadingGen}
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.97 }}
            transition={SPRINGS.quickControl}
            onClick={handleGenerateSimilar}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold glass-micro cursor-pointer ml-auto"
            style={{ color: 'var(--accent-secondary)' }}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{loadingGen ? 'Generating…' : 'Practice Similar Q'}</span>
          </motion.button>
        </div>
      </div>
    </motion.article>
  );
}
