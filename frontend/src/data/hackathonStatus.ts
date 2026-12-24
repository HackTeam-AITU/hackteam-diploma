import { dateKey, day } from './dates';
import { today } from './examples';
import type { Hackathon } from './types';

export const isFull = ({ maxParticipants, registeredCount }: Hackathon) => maxParticipants !== null && registeredCount >= maxParticipants;

export const isOpen = (hackathon: Hackathon) => !isFull(hackathon) && dateKey(hackathon.registrationClosesAt) >= today;

export function registrationStatus(hackathon: Hackathon, registered: boolean) {
  if (registered) return 'You are registered';
  if (isFull(hackathon)) return 'No places left';
  return isOpen(hackathon) ? `Register by ${day(hackathon.registrationClosesAt)}` : 'Registration closed';
}
