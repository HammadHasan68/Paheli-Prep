'use client';

import * as React from 'react';
import { PuzzleView } from '@/features/puzzles/PuzzleView';
import { CompanionPanel } from '@/features/companion/CompanionPanel';

export function ChallengeWorkspace({ conceptId }: { conceptId: string }) {
  const [puzzleId, setPuzzleId] = React.useState<string | undefined>(undefined);
  const [hasAttempted, setHasAttempted] = React.useState(false);
  const [lastAttemptText, setLastAttemptText] = React.useState<string | undefined>(undefined);
  const [correctCount, setCorrectCount] = React.useState(0);
  const [incorrectCount, setIncorrectCount] = React.useState(0);

  const totalAttempts = correctCount + incorrectCount;
  const accuracy = totalAttempts > 0 ? Math.round((correctCount / totalAttempts) * 100) : 0;
  const rating =
    totalAttempts === 0
      ? 'No attempts yet'
      : accuracy >= 80
        ? 'Excellent'
        : accuracy >= 60
          ? 'Good'
          : accuracy >= 40
            ? 'Bad'
            : 'Worst';
  const ratingColor =
    totalAttempts === 0
      ? 'text-muted-foreground'
      : accuracy >= 80
        ? 'text-emerald-400'
        : accuracy >= 60
          ? 'text-sky-400'
          : accuracy >= 40
            ? 'text-amber-400'
            : 'text-rose-400';

  return (
    <div className="relative grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <PuzzleView
          conceptId={conceptId}
          onPuzzleLoaded={(id) => {
            setPuzzleId(id);
            setHasAttempted(false);
            setLastAttemptText(undefined);
          }}
          onAttempted={(_id, answer, verdict) => {
            setHasAttempted(true);
            setLastAttemptText(typeof answer === 'string' ? answer : JSON.stringify(answer));
            if (verdict === 'correct') setCorrectCount((c) => c + 1);
            else setIncorrectCount((c) => c + 1);
          }}
        />
      </div>
      <div className="space-y-4">
        <div className="rounded-xl border border-border bg-card p-4 space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            <span>Session Score</span>
            <span className={ratingColor}>{rating}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-emerald-400 font-medium">Correct: {correctCount}</span>
            <span className="text-rose-400 font-medium">Incorrect: {incorrectCount}</span>
            <span className="text-muted-foreground">{totalAttempts > 0 ? `${accuracy}%` : '—'}</span>
          </div>
        </div>
        <CompanionPanel
          conceptId={conceptId}
          puzzleId={puzzleId}
          hasAttempted={hasAttempted}
          lastAttemptText={lastAttemptText}
        />
      </div>
    </div>
  );
}
