import { useEffect, useState } from 'react';
import { onSeenChange, unseenCount } from './changelog';

/** How many updates this device has not opened yet; refreshes when «Не жаңа» is opened. */
export function useWhatsNewUnseen() {
  const [count, setCount] = useState(() => unseenCount());
  useEffect(() => onSeenChange(() => setCount(unseenCount())), []);
  return count;
}
