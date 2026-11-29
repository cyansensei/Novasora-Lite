/** Ikon item dan equipment. */
import { EQ_IMG } from '../data/equipment.js';

var IV_SVG = {
  art: '<path d="M24 4l14 12-14 28L10 16z"/><path d="M10 16h28M24 4l-5 12 5 28 5-28z" fill="none"/>',
  man: '<path d="M9 8h24a6 6 0 0 1 6 6v26H15a6 6 0 0 1-6-6z"/><path d="M15 40a6 6 0 0 1-6-6M16 15h16M16 22h12" fill="none"/>',
  core: '<circle cx="24" cy="24" r="18"/><circle cx="24" cy="24" r="8" fill="none"/>',
  exp: '<path d="M12 6h18l8 8v28H12z"/><path d="M30 6v8h8M17 22h16M17 29h16M17 36h10" fill="none"/>',
  seal: '<circle cx="24" cy="24" r="18"/><path d="M24 12l3.6 7.4 8.1 1.1-5.9 5.7 1.4 8.1L24 30.4l-7.2 3.9 1.4-8.1-5.9-5.7 8.1-1.1z" fill="none"/>',
  badge: '<path d="M24 5l16 6v12c0 10-7 17-16 20C15 40 8 33 8 23V11z"/><path d="M24 14v18M16 22h16" fill="none"/>',
  prism: '<path d="M24 5L42 40H6z"/><path d="M24 5v35M15 22h18" fill="none"/>',
  eq: '<path d="M39 5h4v4L26 26l-4-4z"/><path d="M17 25l6 6M14 28l-6 6 4 4 6-6" fill="none"/>',
};
function ivIcon(ic) {
  if (EQ_IMG[ic]) return '<img src="' + EQ_IMG[ic] + '" alt="" draggable="false">';
  return (
    '<svg viewBox="0 0 48 48" fill="var(--gc)" stroke="var(--gs)" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">' +
    IV_SVG[ic] +
    '</svg>'
  );
}

export { IV_SVG, ivIcon };
