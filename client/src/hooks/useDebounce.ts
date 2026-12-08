import { useEffect, useState } from 'react';

/**
 * Trì hoãn cập nhật giá trị sau một khoảng thời gian (tránh spam API khi gõ tìm kiếm)
 */
export function useDebounce<T>(value: T, delay = 400): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}
