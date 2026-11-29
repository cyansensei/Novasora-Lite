/** Pemberian hadiah. */
import { DATA } from '../inti/simpanan.js';
import { addExp } from '../sistem/exp.js';

function give(r) {
  DATA.credit += r.c;
  DATA.diamond += r.d;
  addExp(r.x);
}

export { give };
