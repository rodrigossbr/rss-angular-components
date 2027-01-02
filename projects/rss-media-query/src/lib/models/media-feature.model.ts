/**
 * Predefined responsive features, device categories, input capabilities, and user preferences.
 */
export enum RssMediaFeature {
  // Device groups
  Mobile = 'mobile',
  Tablet = 'tablet',
  Desktop = 'desktop',

  // Material-style device + orientation combinations
  Handset = 'handset',
  HandsetPortrait = 'handset-portrait',
  HandsetLandscape = 'handset-landscape',
  TabletPortrait = 'tablet-portrait',
  TabletLandscape = 'tablet-landscape',
  Web = 'web',
  WebPortrait = 'web-portrait',
  WebLandscape = 'web-landscape',

  // Range shortcuts derived from active breakpoint scale
  SmUp = 'sm-up',
  MdUp = 'md-up',
  LgUp = 'lg-up',
  XlUp = 'xl-up',
  SmDown = 'sm-down',
  MdDown = 'md-down',
  LgDown = 'lg-down',

  // Orientation
  Portrait = 'portrait',
  Landscape = 'landscape',

  // Input & display capabilities
  Touch = 'touch',
  CoarsePointer = 'coarse-pointer',
  FinePointer = 'fine-pointer',
  CanHover = 'can-hover',
  NoHover = 'no-hover',
  Retina = 'retina',

  // User preferences & media type
  PrefersDark = 'prefers-dark',
  PrefersLight = 'prefers-light',
  ReducedMotion = 'reduced-motion',
  HighContrast = 'high-contrast',
  Print = 'print',
}
