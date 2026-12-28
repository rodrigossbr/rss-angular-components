export interface RssImageItem {
  readonly src: string;
  readonly title?: string;
  readonly alt?: string;
  readonly thumbnailSrc?: string;
}

export type RssImageViewerSize = 'small' | 'medium' | 'large' | 'responsive';

export type RssThumbnailPosition = 'left' | 'right' | 'bottom' | 'top' | 'none';

export type RssMagnifierPosition = 'right' | 'left' | 'top' | 'bottom' | 'inside';

export type RssDragAxis = 'x' | 'y';

export interface RssDragEvent {
  readonly position: RssPoint;
  readonly delta: RssPoint;
}

export interface RssImageViewerDimensions {
  readonly width: number;
  readonly height: number;
  readonly lensSize: number;
}

export interface RssPoint {
  readonly x: number;
  readonly y: number;
}

export const RSS_IMAGE_VIEWER_PRESETS: Readonly<
  Record<Exclude<RssImageViewerSize, 'responsive'>, RssImageViewerDimensions>
> = {
  small: {
    width: 440,
    height: 290,
    lensSize: 120,
  },
  medium: {
    width: 600,
    height: 400,
    lensSize: 160,
  },
  large: {
    width: 760,
    height: 500,
    lensSize: 200,
  },
};
