// Orthographic scenery. Roof edges follow the two ground axes.
export const scenery = `
<pattern id="grass" width="71" height="59" patternUnits="userSpaceOnUse">
  <path d="M4 7l2 2 1-4M26 28l1 2 2-3M54 42l2 2 2-2" fill="none" stroke="#669d54" stroke-width=".85" opacity=".3"/>
  <path d="M51 10h3M7 48h2M32 56h2" stroke="#f4ffc8" opacity=".6"/>
</pattern>
<linearGradient id="field" x2=".25" y2="1"><stop stop-color="#c3dd8e"/><stop offset="1" stop-color="#98ca89"/></linearGradient>
<radialGradient id="leaves" cx=".27" cy=".2" r=".86">
  <stop stop-color="#eaff96"/><stop offset=".44" stop-color="#91c954"/><stop offset="1" stop-color="#4d9b62"/>
</radialGradient>
<g id="tree">
  <ellipse cx="3.1" cy=".2" rx="6" ry="2.3" fill="#35694c" opacity=".24"/>
  <path d="M-.8 0l.4-6h1L1 0Z" fill="#986c42"/>
  <path d="M-5 -6Q-6 -10 -3 -13Q0 -17 3 -13Q6 -9 5 -5Q4 -2 0 -2Q-5 -2 -5 -6" fill="url(#leaves)"/>
  <ellipse cx="-1.5" cy="-9" rx="3.1" ry="4.3" fill="currentColor" opacity=".45"/>
  <path d="M0 -2v-4m0 2 2-2" fill="none" stroke="#447c40" stroke-width=".45"/>
</g>
<g id="fir">
  <ellipse cx="3" cy="0" rx="6" ry="2.4" opacity=".25" fill="#2c6952"/>
  <path stroke="#996740" stroke-width="1.6" d="M0 0v-5"/>
  <path d="M-5 -4L0 -14L5 -4L1 -2Z" fill="#398565"/>
  <path d="M-5 -4L0 -14L1 -2Z" fill="#62af68"/>
  <path d="M-4 -8L0 -17L4 -8L1 -6Z" fill="#459561"/>
  <path d="M-4 -8L0 -17L1 -6Z" fill="#91ce69"/>
  <path d="M-3 -12L0 -20L3 -12L.7 -10Z" fill="#62ad61"/>
  <path d="M-3 -12L0 -20L.7 -10Z" fill="#b8df72"/>
</g>
<g id="villa">
  <path d="M-7 6L-2 0L10 2L13 7L5 12Z" fill="#2a6447" opacity=".26"/>
  <path d="M-7 1L-2 -5L2 -.6V9.5L-7 6.3Z" fill="#fff3d9"/>
  <path d="M2 -.6L7 -3V3L2 9.5Z" fill="#d0bda2"/>
  <path d="M-7 1L-2 -5L2 -.6V5L-7 1.8Z" fill="#fff9ea"/>
  <path d="M-7 6.3V1L2 4V9.5Z" fill="#fff2d8"/>
  <path d="M-6 3l2 .7v2l-2-.7Zm5 1.8 2 .7v2l-2-.7Z" fill="#65919a"/>
  <path d="M-3.6 7.6V3.8l2 .7v3.8Z" fill="#995738"/>
  <path d="M3 5l1.2-1.5v2L3 7Zm2-2.6L6.2 1v2L5 4.5Z" fill="#52717a"/>
  <path d="M-8 1L-2.7 -2.8L2.7 4.9Z" fill="#fff4dc"/>
  <circle cx="-2.6" cy=".4" r=".75" fill="#628391"/>
  <path d="M-8 1L-3 -5.6L2.3 -9.4L-2.7 -2.8Z" fill="currentColor"/>
  <path d="M-8 1L-3 -5.6L2.3 -9.4L-2.7 -2.8Z" fill="white" opacity=".24"/>
  <path d="M-2.7 -2.8L2.3 -9.4L8 -2L2.7 4.9Z" fill="currentColor"/>
  <path d="M-2.7 -2.8L2.3 -9.4L8 -2L2.7 4.9Z" fill="#301f28" opacity=".12"/>
  <path d="M-8 1L-2.7 -2.8L2.7 4.9L8 -2" fill="none" stroke="#674537" stroke-width=".65" stroke-linejoin="round"/>
  <path d="M-2.7 -2.8L2.3 -9.4M-6.7 0L-1.6 -6.6M-5 -1L.1 -7.7" stroke="white" opacity=".36" stroke-width=".35"/>
  <path d="M2 -4V-8L4 -7.3V-3Z" fill="#fff1db"/><path d="M4 -7.3L5 -8.4V-4L4 -3Z" fill="#bd9f87"/>
  <path d="M1.7 -8L2.8 -9.4L5.4 -8.5L4.2 -7Z" fill="#5b4c46"/>
</g>
<g id="cottage">
  <path d="M-8 6L-2 0L10 2L13 7L5 12Z" fill="#2a6447" opacity=".26"/>
  <path d="M-7 0L3 3.6V10L-7 6.4Z" fill="#fff8df"/>
  <path d="M3 3.6L7 -2V4.4L3 10Z" fill="#d4b294"/>
  <path d="M-6 2l2 .72v2.5L-6 4.5ZM-3 3l2 .72v2.5l-2-.72Z" fill="#77a5b4"/>
  <path d="M0 9V4.4l1.9 .7v4.6Z" fill="#966344"/>
  <path d="M-8 0L-3 -6.6L8 -2.6L3 4Z" fill="currentColor"/>
  <path d="M-8 0L-4 -7.4L5 -4L3 4Z" fill="currentColor"/>
  <path d="M-8 0L-4 -7.4L5 -4L3 4Z" fill="white" opacity=".13"/>
  <path d="M3 4L5 -4L8 -2.6Z" fill="#263945" opacity=".28"/>
  <path d="M-8 0L3 4L8 -2.6" fill="none" stroke="#5a4f48" stroke-width=".55"/>
  <path d="M-3 0V-3L-1 -4L1 -1V1.4Z" fill="#fff6de"/>
  <path d="M-3.4 -3L-1 -4.4L1.4 -.8L3 -3L1 -6L-1 -4.4" fill="#595e5c" stroke="#595e5c" stroke-width=".5"/>
  <path d="M-2 -2L0 -1.3V.3L-2 -.4Z" fill="#5f8691"/>
</g>`
