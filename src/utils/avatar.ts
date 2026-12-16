import { publicEnv } from '../lib/env';
const INITIALS_AVATAR_BASE = String(publicEnv('VITE_AVATAR_BASE_URL') || 'https://api.dicebear.com/7.x/initials/svg');

export type AvatarTone = 'brand' | 'neutral';

const TONES: Record<AvatarTone, { background: string; text: string }> = {
  brand: { background: 'cbebc3', text: '163422' },
  neutral: { background: 'e2e3e1', text: '424843' },
};

export function initialsAvatarUrl(name: string, tone: AvatarTone = 'brand'): string {
  const { background, text } = TONES[tone];
  return `${INITIALS_AVATAR_BASE}?seed=${encodeURIComponent(name)}&backgroundColor=${background}&textColor=${text}`;
}
