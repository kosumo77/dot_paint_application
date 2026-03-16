import { useState, useEffect } from 'react';
import { serializeProject, deserializeProject, type SerializedProject } from '../utils/projectSerializer';
import type { Project } from '../types';

export function useLocalStorage<T>(key: string, initialValue: T) {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      if (!item) return initialValue;

      const parsed = JSON.parse(item);
      
      // Projectデータ（ドット絵データ）の場合はデシリアライズする
      if (key === 'dot-pix-project' && parsed.layers) {
        return deserializeProject(parsed as SerializedProject) as unknown as T;
      }
      
      return parsed;
    } catch (error) {
      console.error(error);
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      let valueToStore = storedValue;
      
      // Projectデータの場合は数値化して保存
      if (key === 'dot-pix-project' && (storedValue as any).layers) {
        valueToStore = serializeProject(storedValue as unknown as Project) as unknown as T;
      }
      
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.error(error);
    }
  }, [key, storedValue]);

  return [storedValue, setStoredValue] as const;
}
