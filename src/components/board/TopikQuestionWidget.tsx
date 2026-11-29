"use client";

import { useEffect, useState } from "react";
import { Check, GraduationCap, X } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageProvider";
import { fetchTodayTopikQuestion } from "@/lib/supabase/topik";
import type { TopikQuestion } from "@/lib/types";
import { cn } from "@/lib/utils";

export function TopikQuestionWidget() {
  const { t } = useLanguage();
  const [question, setQuestion] = useState<TopikQuestion | null>(null);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchTodayTopikQuestion()
      .then((q) => {
        if (!cancelled) setQuestion(q);
      })
      .catch(() => {
        if (!cancelled) setQuestion(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // 답을 고르고 2분 뒤에는 다시 처음(미선택) 상태로 돌아간다.
  useEffect(() => {
    if (selected === null) return;
    const timer = setTimeout(() => setSelected(null), 2 * 60 * 1000);
    return () => clearTimeout(timer);
  }, [selected]);

  if (loading || !question) return null;

  return (
    <div className="relative mb-4 overflow-hidden rounded-lg border-2 border-[var(--color-brand-red)] bg-white p-4 gg-glossy">
      <div className="mb-3 flex items-center gap-2.5">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--color-brand-red-light)]">
          <GraduationCap size={16} className="text-[var(--color-brand-red)]" aria-hidden />
        </span>
        <span className="text-base font-extrabold">{t("topik.title")}</span>
        <span className="shrink-0 rounded bg-[var(--color-badge-yellow)] px-1.5 py-0.5 text-[10px] font-bold text-black">
          {t("topik.badge")}
        </span>
      </div>

      {question.passage && (
        <p className="mb-2 rounded-md bg-[var(--color-brand-red-light)]/40 p-2 text-sm whitespace-pre-wrap break-words">
          {question.passage}
        </p>
      )}
      <p className="mb-3 text-sm font-medium">{question.question}</p>

      <div className="flex flex-col gap-1.5">
        {question.choices.map((choice, i) => {
          const isCorrect = i === question.answerIndex;
          const isSelected = i === selected;
          return (
            <button
              key={i}
              type="button"
              onClick={() => setSelected(i)}
              disabled={selected !== null}
              className={cn(
                "flex items-center gap-2 rounded-md border px-3 py-1.5 text-left text-sm transition-colors",
                selected === null &&
                  "border-[var(--color-border-gray)] bg-white hover:border-[var(--color-brand-red)]",
                selected !== null && isCorrect && "border-green-800 bg-green-600 text-white",
                selected !== null &&
                  isSelected &&
                  !isCorrect &&
                  "border-[var(--color-brand-red)] bg-[var(--color-brand-red-light)] text-[var(--color-brand-red)]",
                selected !== null &&
                  !isSelected &&
                  !isCorrect &&
                  "border-[var(--color-border-gray-light)] bg-white text-[var(--color-text-muted)]",
              )}
            >
              <span
                className={cn(
                  "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[11px] font-bold",
                  selected === null && "border-[var(--color-border-gray)] text-[var(--color-text-muted)]",
                  selected !== null && isCorrect && "border-white/70 text-white",
                  selected !== null &&
                    isSelected &&
                    !isCorrect &&
                    "border-[var(--color-brand-red)] text-[var(--color-brand-red)]",
                  selected !== null &&
                    !isSelected &&
                    !isCorrect &&
                    "border-[var(--color-border-gray-light)] text-[var(--color-text-muted)]",
                )}
              >
                {i + 1}
              </span>
              <span className="flex-1">{choice}</span>
              {selected !== null && isCorrect && <Check size={14} className="shrink-0" aria-hidden />}
              {selected !== null && isSelected && !isCorrect && <X size={14} className="shrink-0" aria-hidden />}
            </button>
          );
        })}
      </div>

      {selected !== null && (
        <p className="mt-3 rounded-md bg-[var(--color-brand-red-light)]/40 p-2 text-xs text-[var(--color-text-muted)]">
          {question.explanation}
        </p>
      )}
    </div>
  );
}
