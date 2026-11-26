import { useEffect, useState } from 'react';
import { getCartSummary, subscribeCart } from '../services/cartBridge';


export function useCartSummary() {
  const [summary, setSummary] = useState(getCartSummary);
  useEffect(() => subscribeCart(() => setSummary(getCartSummary())), []);
  return summary;
}
