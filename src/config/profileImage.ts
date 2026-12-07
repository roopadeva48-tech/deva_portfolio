/**
 * Centralized profile image configuration.
 * Keeps the portrait asset path and framing/zoom settings in one dedicated file.
 */
export const PROFILE_IMAGE = {
  src: '/assets/profile/deva_photo.jpg',
  alt: 'Devaroopa',
  /** Focus point on the subject inside the wide rooftop portrait */
  objectPosition: '48% 64%',
  /** Zoom scale to frame the portrait closely inside the Polaroid window */
  zoomScale: 1.8,
  hoverZoomScale: 1.9,
} as const;
