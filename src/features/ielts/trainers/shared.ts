import type { IeltsProgress } from '../types';
import type { UpdateProgress } from '../progress';

export interface TrainerProps {
  /** Paid course unlocked. */
  access: boolean;
  progress: IeltsProgress;
  update: UpdateProgress;
  onBack: () => void;
  /** Called when the learner taps something that needs the full course. */
  onLocked: (reason?: string) => void;
}
