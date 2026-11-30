export const designTokens = {
  theme: {
    primary: {
      100: "#fee1d8",
      200: "#fdc2ad",
      300: "#fba383",
      400: "#fa855a",
      500: "#f96934",
      600: "#f84d0e",
      700: "#d83f07",
      800: "#b13405",
      900: "#8b2904",
      1000: "#651d03",
    },
    secondary: {
      100: "#ace4fe",
      200: "#82d6fe",
      300: "#58c8fd",
      400: "#2fbafd",
      500: "#05adfc",
      600: "#0291d5",
      700: "#0275ab",
      800: "#015882",
      900: "#013c58",
      1000: "#012738",
    },
    neutral: {
      100: "#ffffff",
      200: "#e8e8e8",
      300: "#d2d2d2",
      400: "#bbbbbb",
      500: "#a4a4a4",
      600: "#8e8e8e",
      700: "#777777",
      800: "#606060",
      900: "#4a4a4a",
      1000: "#333333",
    },
    tertiary: {
      100: "#d8f0f8",
      200: "#b0e2ec",
      300: "#89d3e3",
      400: "#62c4da",
      500: "#45b9d3",
      600: "#2ea9c5",
      700: "#2790a8",
      800: "#21778a",
      900: "#1a5e6d",
      1000: "#13444f",
    },
    quaternary: {
      100: "#fdefd3",
      200: "#fbdea7",
      300: "#face7a",
      400: "#f1bd4e",
      500: "#f7b02a",
      600: "#f1a10a",
      700: "#cd8908",
      800: "#a97107",
      900: "#855905",
      1000: "#614104",
    },
    quinary: {
      100: "#f6ffea",
      200: "#d5ff9d",
      300: "#b4ff50",
      400: "#93ff02",
      500: "#87b400",
    },
    status: {
      red: {
        100: "#febcc2",
        200: "#fc7a85",
        300: "#fb3748",
        400: "#e70518",
        500: "#a30311",
        block100: "#fb3748",
        block200: "#d00416",
      },
      yellow: {
        100: "#ffeda1",
        200: "#ffdb43",
        300: "#ffd008",
        400: "#cba400",
        500: "#907500",
        block100: "#ffdb43",
        block200: "#dfb400",
      },
      green: {
        100: "#adf2cd",
        200: "#5be59b",
        300: "#1fc16b",
        400: "#189653",
        500: "#116b3c",
        block100: "#84ebb4",
        block200: "#1fc16b",
      },
    },
  },
} as const;

export const fontTokens = {
  sans: "var(--font-plus-jakarta-sans), ui-sans-serif, system-ui, sans-serif",
  headline: "var(--font-magic-retro), cursive, sans-serif",
  display: "var(--font-magic-retro), cursive, sans-serif",
} as const;

export const themeColors = designTokens.theme;

export type DesignTokens = typeof designTokens;
export type FontTokens = typeof fontTokens;
export type ThemeColors = typeof themeColors;
export type PrimaryShade = keyof ThemeColors["primary"];
export type SecondaryShade = keyof ThemeColors["secondary"];
export type NeutralShade = keyof ThemeColors["neutral"];
export type TertiaryShade = keyof ThemeColors["tertiary"];
export type QuaternaryShade = keyof ThemeColors["quaternary"];
export type QuinaryShade = keyof ThemeColors["quinary"];
export type StatusColorName = keyof ThemeColors["status"];
export type StatusShade = keyof ThemeColors["status"]["red"];
