export type RssCameraOverlay =
  | 'none'
  | 'document'
  | 'cnh'
  | 'card'
  | 'passport'
  | 'selfie'
  | 'selfie-document'
  | 'smartphone'
  | 'tablet'
  | 'notebook'
  | 'qrcode'
  | 'grid';

export const RSS_CAMERA_OVERLAY_SPECS = {
  supportedFormats: ['image/svg+xml', 'image/png', 'image/webp'] as const,
  recommendedFormat: 'image/svg+xml',
  recommendedLandscapePx: '1280×720',
  recommendedPortraitPx: '1080×1920',
  maxRecommendedSizeKb: 150,
  safeMarginPercent: 15,
  transparencyRequired: true,
} as const;
