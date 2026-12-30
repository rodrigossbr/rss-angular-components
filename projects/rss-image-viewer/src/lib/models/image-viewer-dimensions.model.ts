import { RssImageViewerSize } from './image-viewer-layout.model';

export interface RssImageViewerDimensions {
  readonly width: number;
  readonly height: number;
  readonly lensSize: number;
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
