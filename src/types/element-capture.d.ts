// Capture d'un seul élément de la page (Chromium), absente des types du DOM.
export {};

declare global {
  interface Window {
    RestrictionTarget?: { fromElement: (element: Element) => Promise<object> };
  }
  interface MediaStreamTrack {
    restrictTo?: (target: object | null) => Promise<void>;
  }
  interface DisplayMediaStreamOptions {
    preferCurrentTab?: boolean;
  }
  interface MediaTrackConstraints {
    cursor?: 'always' | 'motion' | 'never';
  }
}
