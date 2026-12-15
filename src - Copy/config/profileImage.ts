/**
 * Centralized profile image configuration.
 * Keeps the portrait asset path and framing/zoom settings in one dedicated file.
 */
export const PROFILE_IMAGE = {
  src: '/assets/profile/deva_photo.jpg',
  alt: 'Devaroopa',
  /** Focus point on the subject inside the portrait */
  objectPosition: '53% 40%',
  /** Zoom scale to frame the portrait closely inside the Polaroid window */
  zoomScale: 1.55,
  hoverZoomScale: 1.65,
} as const;
