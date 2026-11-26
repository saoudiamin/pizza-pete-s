import { DEVISE } from '../config';

export const formatPrix = (n) => `${Number(n).toFixed(2)} ${DEVISE}`;
export const formatSupplement = (n) => (Number(n) === 0 ? 'Inclus' : `+${formatPrix(n)}`);
