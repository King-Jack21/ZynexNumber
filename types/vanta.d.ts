declare module "three";

declare module "vanta/dist/vanta.net.min" {
  export interface VantaNetEffect {
    destroy: () => void;
  }
  interface NetOptions {
    el: HTMLElement;
    THREE: unknown;
    color?: number;
    backgroundColor?: number;
    points?: number;
    maxDistance?: number;
    spacing?: number;
    showDots?: boolean;
    mouseControls?: boolean;
  }
  const NET: (options: NetOptions) => VantaNetEffect;
  export default NET;
}

declare module "vanta/dist/vanta.fog.min" {
  const Fog: (options: Record<string, unknown>) => { destroy: () => void };
  export default Fog;
}
