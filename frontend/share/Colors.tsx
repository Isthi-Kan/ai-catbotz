import { getCurrentThemeColors, ThemeColors } from './ThemeContext';

const Colors = new Proxy({} as ThemeColors, {
  get(_target, prop: string) {
    const current = getCurrentThemeColors();
    return (current as any)[prop];
  },
});

export default Colors;