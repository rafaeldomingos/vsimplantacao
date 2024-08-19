// src/libs/utils.ts
type ClassValue = string | boolean | undefined | null | { [key: string]: boolean };

export function cn(...classes: ClassValue[]) {
  return classes
    .flatMap(cls => {
      if (typeof cls === 'string') {
        return cls;
      } else if (typeof cls === 'object' && cls !== null) {
        return Object.keys(cls).filter(key => cls[key]);
      }
      return [];
    })
    .join(' ');
}
