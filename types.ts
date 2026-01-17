export type ProjectStatus = 'WIP' | 'DONE' | 'HOLD' | 'SOLD';

export type ProjectType = 'beat' | 'mix' | 'recording';

export interface Project {
  id: string;
  name: string;
  type: ProjectType;
  status: ProjectStatus;
  bpm: number;
  key: string;
  notes?: string;
  tags?: string[];
  updatedAt: string;
}

export const STATUS_COLORS: Record<ProjectStatus, string> = {
  WIP: 'text-gray-400',
  DONE: 'text-red-600',
  HOLD: 'text-red-900',
  SOLD: 'text-red-500 drop-shadow-[0_0_8px_rgba(255,0,0,0.8)]'
};