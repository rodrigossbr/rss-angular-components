import { RssPoint } from './point.model';

export type RssDragAxis = 'x' | 'y';

export interface RssDragEvent {
  readonly position: RssPoint;
  readonly delta: RssPoint;
}
