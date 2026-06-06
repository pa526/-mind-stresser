import { useState } from 'react';

/**
 * A custom hook to synchronize state with localStorage.
 * 
 * @template T
 * @param {string} key - The localStorage key.
 * @param {T} initialValue - The initial value if key is not found in localStorage.
 * @returns {[T, (value: T | ((val: T) => T)) => void]} The stored value and a setter function.
 */
export function useLocalStorage(key, initialValue) {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  });

  const setValue = (value) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.error(`Error setting localStorage key "${key}":`, error);
    }
  };

  return [storedValue, setValue];
}
