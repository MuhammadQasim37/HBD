export interface StarMemory {
  title: string;
  prose: string;
}

export interface CelebrationState {
  recipient: string;
  sender: string;
  photoUrl: string;
  letter: string;
  stars: StarMemory[];
  reasons: string[];
}

export interface StarPoint {
  x: number;
  y: number;
  roman: string;
}

export interface HeartParticle {
  id: number;
  icon: string;
  left: number;
  size: number;
  duration: number;
  delay: number;
  drift: number;
  spin: number;
}
