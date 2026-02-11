'use client';
import { useState, useEffect, useCallback } from 'react';

// Custom event dispatcher to notify other hooks/components of data changes
const dispatcher = new EventTarget();

export function useLocalStorage<T>(key: string, initialValue: T) {
  // State to store our value
  const [storedValue, setStoredValue] = useState<T>(() => {
    if (typeof window === 'undefined') {
      return initialValue;
    }
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(error);
      return initialValue;
    }
  });

  // Effect to update local storage when state changes
  useEffect(() => {
    if (typeof window !== 'undefined') {
        try {
            window.localStorage.setItem(key, JSON.stringify(storedValue));
            // Dispatch a custom event to notify other instances of this hook
            dispatcher.dispatchEvent(new CustomEvent(key, { detail: storedValue }));
        } catch (error) {
            console.error(error);
        }
    }
  }, [key, storedValue]);

  // Effect to listen for changes from other tabs/windows
  useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === key && event.newValue) {
        try {
            setStoredValue(JSON.parse(event.newValue));
        } catch (error) {
            console.error(error);
        }
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [key]);

    // Effect to listen for changes from the same tab (dispatched by our custom dispatcher)
  useEffect(() => {
    const handleLocalChange = (event: Event) => {
        if (event instanceof CustomEvent) {
            setStoredValue(event.detail);
        }
    };
    dispatcher.addEventListener(key, handleLocalChange);
    return () => {
        dispatcher.removeEventListener(key, handleLocalChange);
    };
  }, [key]);

  return [storedValue, setStoredValue] as const;
}