'use client';

import { useEffect, useState } from 'react';
import { getFormat } from '@/features/media/format-catalog';
import {
  canvasSupportsAvif,
  filterTargetsForRuntime,
  targetsForSource,
  type TargetSpec,
} from '@/features/media/format-targets';
import type { FormatId } from '@/features/media/types';
import type { Locale } from '@/i18n/config';
import { selectField } from '@/lib/ui';
import { cn } from '@/lib/cn';

interface Props {
  locale: Locale;
  from: FormatId;
  sourceKind: 'image' | 'audio' | 'video';
  value: FormatId | '';
  disabled?: boolean;
  onChange: (id: FormatId) => void;
  className?: string;
}

function t(locale: Locale, en: string, pt: string): string {
  return locale === 'pt-BR' ? pt : en;
}

function labelForTarget(spec: TargetSpec): string {
  const f = getFormat(spec.id);
  const base = f?.labelEn ?? spec.id.toUpperCase();
  if (spec.heavy) {
    return `${base} *`;
  }
  return base;
}

function groupTargets(
  targets: TargetSpec[],
  sourceKind: 'image' | 'audio' | 'video',
): { label: string; items: TargetSpec[] }[] {
  if (sourceKind === 'video') {
    const video = targets.filter((t) => getFormat(t.id)?.kind === 'video');
    const audio = targets.filter((t) => getFormat(t.id)?.kind === 'audio');
    const groups: { label: string; items: TargetSpec[] }[] = [];
    if (video.length) groups.push({ label: 'Video', items: video });
    if (audio.length) groups.push({ label: 'Audio extract', items: audio });
    return groups;
  }
  return [{ label: '', items: targets }];
}

export default function FormatTargetSelect({
  locale,
  from,
  sourceKind,
  value,
  disabled,
  onChange,
  className,
}: Props) {
  const [avifOk, setAvifOk] = useState(true);

  useEffect(() => {
    void canvasSupportsAvif().then(setAvifOk);
  }, []);

  const targets = filterTargetsForRuntime(targetsForSource(from, sourceKind), avifOk);
  const groups = groupTargets(targets, sourceKind);

  return (
    <select
      className={cn(selectField(), className)}
      value={value}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value as FormatId)}
      title={t(
        locale,
        '* Uses the heavy media engine (loaded on demand)',
        '* Usa o motor de mídia pesado (carregado sob demanda)',
      )}
    >
      {groups.map((group) => (
        <optgroup key={group.label || 'default'} label={group.label || undefined}>
          {group.items.map((spec) => (
            <option key={spec.id} value={spec.id}>
              {labelForTarget(spec)}
            </option>
          ))}
        </optgroup>
      ))}
    </select>
  );
}
