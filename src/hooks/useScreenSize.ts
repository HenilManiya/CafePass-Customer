import { useWindowDimensions } from 'react-native';

/**
 * Shared screen size breakpoints for compact width/height devices.
 */
export function useScreenSize() {
  const { width, height } = useWindowDimensions();
  const isCompactW = width < 380;
  const isCompactH = height < 740;
  return {
    width,
    height,
    isCompactW,
    isCompactH,
    isCompact: isCompactW || isCompactH,
  };
}

