import { MediaQuery } from 'svelte/reactivity';

export const calm = matchMedia('(prefers-reduced-motion:reduce)');
export const phone = new MediaQuery('(max-width:720px)'), narrow = new MediaQuery('(max-width:900px)'), sedang = new MediaQuery('(max-width:999.98px)');
