/**
 * Built-in responsive breakpoint scale presets.
 * - `'material'`: Material Design / Angular CDK scale (default: `<600`, `600–959`, `960–1279`, `1280–1919`, `>=1920`).
 * - `'tailwind'`: Tailwind CSS inspired scale (`<640`, `640–767`, `768–1023`, `1024–1279`, `>=1280`).
 * - `'bootstrap'`: Bootstrap 5 inspired scale (`<576`, `576–767`, `768–991`, `992–1199`, `>=1200`).
 */
export type RssMediaBreakpointPreset = 'material' | 'tailwind' | 'bootstrap';
