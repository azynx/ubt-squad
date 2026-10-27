import React from 'react';
import { Question } from '../types';
import { QuizArena } from './quiz/QuizArena';

interface QuizModalProps {
  questions: Question[];
  title: string;
  onClose: () => void;
  onFinish?: (stats: { total: number; correct: number; earnedXp: number }) => void;
  infoMessage?: string;
}

/** Practice quiz entry point used across the app; the player itself is ҰБТ АРЕНА. */
export const QuizModal: React.FC<QuizModalProps> = (props) => <QuizArena {...props} />;
