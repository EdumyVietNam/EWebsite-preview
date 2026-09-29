import { useMemo, useState } from "react";
import type { PaperQuestionResponse } from "@/entities/viewmodels/paper-question-response";

export type ExamAnswers = Record<number, number | null>;

/** Local answering state: selected option per question, marks and pager. */
export const useExamAnswers = (
  questions: PaperQuestionResponse[],
  initialAnswers: ExamAnswers = {},
) => {
  const [answers, setAnswers] = useState<ExamAnswers>(initialAnswers);
  const [marked, setMarked] = useState<readonly number[]>([]);
  const [current, setCurrent] = useState(0);

  const total = questions.length;
  const safeCurrent = total === 0 ? 0 : Math.min(current, total - 1);
  const answeredCount = useMemo(
    () =>
      questions.filter(
        (question) =>
          answers[question.questionId] !== undefined &&
          answers[question.questionId] !== null,
      ).length,
    [questions, answers],
  );

  const selectAnswer = (questionId: number, optionId: number) => {
    setAnswers((previous) => ({ ...previous, [questionId]: optionId }));
  };

  const toggleMark = (questionId: number) => {
    setMarked((previous) =>
      previous.includes(questionId)
        ? previous.filter((id) => id !== questionId)
        : [...previous, questionId],
    );
  };

  const goTo = (index: number) => {
    if (total === 0) return;
    setCurrent(Math.min(Math.max(index, 0), total - 1));
  };

  return {
    answers,
    marked,
    current: safeCurrent,
    total,
    answeredCount,
    selectAnswer,
    toggleMark,
    goTo,
  };
};
