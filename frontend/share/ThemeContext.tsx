import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { getSecureItem, setSecureItem } from './auth';

export type BrightnessMode = 'light' | 'dark';
export type ColorTheme = 'blue' | 'pink' | 'purple' | 'green';

export interface ThemeColors {
  PRIMARY: string;
  PRIMARY_LIGHT: string;
  PRIMARY_DARK: string;
  SECONDARY: string;
  ACCENT: string;
  BACKGROUND: string;
  SURFACE: string;
  CARD: string;
  CARD_ALT: string;
  TITLE: string;
  TEXT: string;
  TEXT_SECONDARY: string;
  PLACEHOLDER: string;
  BORDER: string;
  DIVIDER: string;
  SUCCESS: string;
  WARNING: string;
  ERROR: string;
  INFO: string;
  SHADOW: string;
  OVERLAY: string;
  WHITE: string;
  BLACK: string;
  GRADIENT_PRIMARY: string[];
}

const COLOR_PALETTES: Record<ColorTheme, {
  PRIMARY: string;
  PRIMARY_LIGHT: string;
  PRIMARY_DARK: string;
  SECONDARY: string;
  ACCENT: string;
  CARD_ALT_LIGHT: string;
  CARD_ALT_DARK: string;
  GRADIENT: string[];
}> = {
  blue: {
    PRIMARY: '#1ba7ff',
    PRIMARY_LIGHT: '#93C5FD',
    PRIMARY_DARK: '#1D4ED8',
    SECONDARY: '#22D3EE',
    ACCENT: '#60A5FA',
    CARD_ALT_LIGHT: '#EFF6FF',
    CARD_ALT_DARK: '#1E293B',
    GRADIENT: ['#3B82F6', '#1ba7ff', '#60A5FA'],
  },
  pink: {
    PRIMARY: '#EC4899',
    PRIMARY_LIGHT: '#FBCFE8',
    PRIMARY_DARK: '#BE185D',
    SECONDARY: '#F472B6',
    ACCENT: '#FB7185',
    CARD_ALT_LIGHT: '#FDF2F8',
    CARD_ALT_DARK: '#2A1A24',
    GRADIENT: ['#F43F5E', '#EC4899', '#F472B6'],
  },
  purple: {
    PRIMARY: '#8B5CF6',
    PRIMARY_LIGHT: '#DDD6FE',
    PRIMARY_DARK: '#6D28D9',
    SECONDARY: '#A78BFA',
    ACCENT: '#C084FC',
    CARD_ALT_LIGHT: '#F5F3FF',
    CARD_ALT_DARK: '#241B35',
    GRADIENT: ['#7C3AED', '#8B5CF6', '#A78BFA'],
  },
  green: {
    PRIMARY: '#10B981',
    PRIMARY_LIGHT: '#A7F3D0',
    PRIMARY_DARK: '#047857',
    SECONDARY: '#34D399',
    ACCENT: '#6EE7B7',
    CARD_ALT_LIGHT: '#ECFDF5',
    CARD_ALT_DARK: '#132E27',
    GRADIENT: ['#059669', '#10B981', '#34D399'],
  },
};

export const getThemeColors = (mode: BrightnessMode, color: ColorTheme): ThemeColors => {
  const palette = COLOR_PALETTES[color] || COLOR_PALETTES.blue;
  const isDark = mode === 'dark';

  return {
    PRIMARY: palette.PRIMARY,
    PRIMARY_LIGHT: palette.PRIMARY_LIGHT,
    PRIMARY_DARK: palette.PRIMARY_DARK,
    SECONDARY: palette.SECONDARY,
    ACCENT: palette.ACCENT,

    BACKGROUND: isDark ? '#0F172A' : '#f6faff',
    SURFACE: isDark ? '#1E293B' : '#FFFFFF',
    CARD: isDark ? '#1E293B' : '#FFFFFF',
    CARD_ALT: isDark ? palette.CARD_ALT_DARK : palette.CARD_ALT_LIGHT,

    TITLE: palette.PRIMARY,
    TEXT: isDark ? '#F8FAFC' : '#1E293B',
    TEXT_SECONDARY: isDark ? '#94A3B8' : '#64748B',
    PLACEHOLDER: isDark ? '#64748B' : '#94A3B8',

    BORDER: isDark ? '#334155' : '#E0E7FF',
    DIVIDER: isDark ? '#1E293B' : '#EEF2FF',

    SUCCESS: '#22C55E',
    WARNING: '#F59E0B',
    ERROR: '#EF4444',
    INFO: '#38BDF8',

    SHADOW: isDark ? 'rgba(0, 0, 0, 0.4)' : 'rgba(59, 130, 246, 0.12)',
    OVERLAY: isDark ? 'rgba(0, 0, 0, 0.65)' : 'rgba(15, 23, 42, 0.45)',

    WHITE: '#FFFFFF',
    BLACK: '#020617',
    GRADIENT_PRIMARY: palette.GRADIENT,
  };
};

let currentActiveColors: ThemeColors = getThemeColors('light', 'blue');

export const getCurrentThemeColors = (): ThemeColors => {
  return currentActiveColors;
};

interface ThemeContextType {
  mode: BrightnessMode;
  colorTheme: ColorTheme;
  colors: ThemeColors;
  isDark: boolean;
  setMode: (mode: BrightnessMode) => Promise<void>;
  setColorTheme: (colorTheme: ColorTheme) => Promise<void>;
}

const ThemeContext = createContext<ThemeContextType>({
  mode: 'light',
  colorTheme: 'blue',
  colors: getThemeColors('light', 'blue'),
  isDark: false,
  setMode: async () => {},
  setColorTheme: async () => {},
});

const STORAGE_MODE_KEY = 'app_brightness_mode';
const STORAGE_COLOR_KEY = 'app_color_theme';

export const ThemeProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [mode, setModeState] = useState<BrightnessMode>('light');
  const [colorTheme, setColorThemeState] = useState<ColorTheme>('blue');

  useEffect(() => {
    const loadThemeSettings = async () => {
      try {
        const savedMode = await getSecureItem(STORAGE_MODE_KEY);
        if (savedMode === 'light' || savedMode === 'dark') {
          setModeState(savedMode);
        }

        const savedColor = await getSecureItem(STORAGE_COLOR_KEY);
        if (savedColor === 'blue' || savedColor === 'pink' || savedColor === 'purple' || savedColor === 'green') {
          setColorThemeState(savedColor);
        }
      } catch (err) {
        console.error('Failed to load theme from storage:', err);
      }
    };

    loadThemeSettings();
  }, []);

  const setMode = async (newMode: BrightnessMode) => {
    setModeState(newMode);
    await setSecureItem(STORAGE_MODE_KEY, newMode);
  };

  const setColorTheme = async (newColor: ColorTheme) => {
    setColorThemeState(newColor);
    await setSecureItem(STORAGE_COLOR_KEY, newColor);
  };

  const colors = getThemeColors(mode, colorTheme);
  currentActiveColors = colors;
  const isDark = mode === 'dark';

  return (
    <ThemeContext.Provider
      value={{
        mode,
        colorTheme,
        colors,
        isDark,
        setMode,
        setColorTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
