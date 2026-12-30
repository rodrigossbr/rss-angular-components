export type RssCameraErrorCode =
  | 'permission-denied'
  | 'not-found'
  | 'overconstrained'
  | 'unsupported'
  | 'unknown';

export interface RssCameraError {
  readonly code: RssCameraErrorCode;
  readonly message: string;
  readonly cause?: unknown;
}
