export interface Quote {
  id: number;
  text: string;
  author: string;
  englishOriginal?: string;
}

export interface Particle {
  id: number;
  x: number;
  y: number;
  size: number;
  speedY: number;
  speedX: number;
  opacity: number;
  scaleSpeed: number;
}
