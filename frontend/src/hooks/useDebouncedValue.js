import { useEffect, useState } from 'react';

/** Trả về value sau khi nó đứng yên delay ms (dùng cho ô tìm kiếm: không tìm lại sau mỗi phím). */
export function useDebouncedValue(value, delay = 250) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}
