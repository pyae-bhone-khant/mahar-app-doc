export const theme = {
  colors: {
    primary: "var(--mahar-primary)",
    primaryHover: "var(--mahar-primary-hover)",
    secondary: "var(--mahar-secondary)",
    accent: "var(--mahar-accent)",
    background: "var(--mahar-background)",
    surface: "var(--mahar-surface)",
    text: "var(--mahar-text)",
    muted: "var(--mahar-muted)",
    border: "var(--mahar-border)",
  },
  radius: {
    small: "var(--mahar-radius-sm)",
    medium: "var(--mahar-radius)",
    large: "var(--mahar-radius-lg)",
  },
  spacing: {
    1: "var(--mahar-space-1)",
    2: "var(--mahar-space-2)",
    3: "var(--mahar-space-3)",
    4: "var(--mahar-space-4)",
    6: "var(--mahar-space-6)",
    8: "var(--mahar-space-8)",
  },
  typography: {
    fontFamily: "var(--mahar-font-family)",
    headingWeight: "800",
  },
} as const;
