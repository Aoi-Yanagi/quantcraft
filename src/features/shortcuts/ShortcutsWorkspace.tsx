import { useEffect, useState } from 'react';
import { LayoutGroup } from 'motion/react';
import { ExpandableSurface } from '../../components/surfaces/ExpandableSurface';
import { ShortcutStepCard } from './ShortcutStepCard';
import { TOPICS, type TopicModule } from '../../data/curriculum';
import { fetchCurriculum, syncShortcutMastery } from '../../lib/apiClient';
import { useUiStore } from '../../store/uiStore';

export function ShortcutsWorkspace() {
  const [tier, setTier] = useState<'ALL' | '1' | '2' | '3'>('ALL');
  const [topics, setTopics] = useState<TopicModule[]>(TOPICS);
  const [dataSource, setDataSource] = useState<'api' | 'local'>('local');
  const activeTopicId = useUiStore((s) => s.activeTopicId);
  const setActiveTopicId = useUiStore((s) => s.setActiveTopicId);
  const [expandedId, setExpandedId] = useState<string | null>(activeTopicId);
  const masteredIds = useUiStore((s) => s.masteredIds);
  const toggleMastered = useUiStore((s) => s.toggleMastered);

  useEffect(() => {
    let active = true;
    fetchCurriculum().then(({ topics: loaded, source }) => {
      if (!active) return;
      setTopics(loaded);
      setDataSource(source);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (activeTopicId) {
      setExpandedId(activeTopicId);
    }
  }, [activeTopicId]);

  const handleOpen = (topicId: string) => {
    setExpandedId(topicId);
    setActiveTopicId(topicId);
  };

  const handleClose = () => {
    setExpandedId(null);
    setActiveTopicId(null);
  };

  const handleToggleMastered = (shortcutId: string) => {
    const nextMastered = !masteredIds.includes(shortcutId);
    toggleMastered(shortcutId);
    void syncShortcutMastery(shortcutId, nextMastered);
  };

  const visible = tier === 'ALL' ? topics : topics.filter((t) => String(t.tier) === tier);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--ink-secondary)]">
            <span>RBI-First Priority Curriculum</span>
            <span className="px-2 py-0.5 rounded-full bg-[var(--glass-well)] font-mono text-[10px]">
              {dataSource === 'api' ? 'PostgreSQL Live' : 'Local Offline Mode'}
            </span>
          </div>
          <h1 className="serif-editorial text-4xl font-normal">All 16 Topics &amp; Shortcuts</h1>
        </div>
        <div className="flex gap-1 p-1 rounded-full glass-base text-xs">
          {(['ALL', '1', '2', '3'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTier(t)}
              className={`px-3.5 py-1.5 rounded-full font-semibold cursor-pointer ${
                tier === t
                  ? 'bg-[var(--active-pill)] text-[var(--accent-primary)] shadow-sm'
                  : 'text-[var(--ink-secondary)]'
              }`}
            >
              {t === 'ALL' ? 'All 16' : `Tier ${t}`}
            </button>
          ))}
        </div>
      </div>

      <LayoutGroup id="shortcut-topics">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visible.map((topic) => (
            <ExpandableSurface
              key={topic.id}
              layoutId={`topic-surface-${topic.id}`}
              title={topic.name}
              expanded={expandedId === topic.id}
              onOpen={() => handleOpen(topic.id)}
              onClose={handleClose}
              preview={
                <div className="space-y-2.5">
                  <div className="flex justify-between text-[11px] font-mono text-[var(--ink-secondary)]">
                    <span>
                      RANK #{String(topic.rank).padStart(2, '0')} · TIER {topic.tier}
                    </span>
                    <span>
                      {topic.shortcuts.length}{' '}
                      {topic.shortcuts.length === 1 ? 'shortcut' : 'shortcuts'}
                    </span>
                  </div>
                  <div className="text-base font-bold">{topic.name}</div>
                  <div className="text-xs text-[var(--ink-secondary)]">{topic.tagline}</div>
                  <div
                    className="text-xs font-semibold pt-1"
                    style={{ color: 'var(--accent-primary)' }}
                  >
                    {topic.rbiWeight} →
                  </div>
                </div>
              }
              detail={
                <div className="space-y-4">
                  <div>
                    <div className="text-xs font-mono text-[var(--ink-secondary)]">
                      RANK #{topic.rank} · TIER {topic.tier}
                    </div>
                    <h2 className="serif-editorial text-4xl font-normal mt-1">{topic.name}</h2>
                    <p className="text-xs text-[var(--ink-secondary)] mt-1">
                      {topic.rbiWeight} · Bank: {topic.bankWeight}
                    </p>
                  </div>

                  {topic.shortcuts.map((sc) => (
                    <ShortcutStepCard
                      key={sc.id}
                      shortcut={sc}
                      mastered={masteredIds.includes(sc.id)}
                      onToggleMastered={() => handleToggleMastered(sc.id)}
                    />
                  ))}
                </div>
              }
            />
          ))}
        </div>
      </LayoutGroup>
    </div>
  );
}
