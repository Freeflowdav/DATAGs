import type { ComponentPropsWithoutRef, ReactElement } from "react";

export interface GalaxyProps extends ComponentPropsWithoutRef<"div"> {
  focal?: [number, number];
  starSpeed?: number;
  density?: number;
  speed?: number;
  mouseInteraction?: boolean;
  mouseRepulsion?: boolean;
  repulsionStrength?: number;
  glowIntensity?: number;
  twinkleIntensity?: number;
  rotationSpeed?: number;
  transparent?: boolean;
  /** Dark stars for a light page. */
  lightMode?: boolean;
  /** Up to four colours. */
  starColors?: string[];
  starSize?: number;
  flareIntensity?: number;
  layers?: number;
  clickWarp?: boolean;
  intro?: boolean;
  opacity?: number;
}
export default function Galaxy(props: GalaxyProps): ReactElement;
