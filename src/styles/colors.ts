// Theme colour codes — aligned with Admin Panel (Blue theme)

export const colors = {
  // Blue — Primary Brand Colors
  primary: "#1F4FD8",
  primaryDark: "#143499",
  primaryLight: "#4F7DF0",
  secondary: "#4B5F86",
  accent: "#3B82F6",

  // Blue — Supporting Shades
  accentMid: "#D6E4FF",
  peach: "#E6EEFF",
  prussian: "#0C2370",
  prussianSlate: "#25449A",
  coolSteel: "#93A8D1",
  balticBlue: "#1F4FD8",
  steelBlue: "#2D5FE3",
  freshSky: "#3B82F6",
  deepSpace: "#0A1A4F",

  // Black & Grey
  black: "#000000",
  carbon: "#111111",
  gunmetal: "#333333",
  ironGrey: "#555555",
  slateGrey: "#777777",
  textPrimary: "#111111",
  textSecondary: "#444444",
  textMuted: "#777777",
  textInverse: "#FFFFFF",

  // White & Light Grey
  cream: "#FFFFFF",
  softPeach: "#E6EEFF",
  blush: "#F3F4F6",
  brightSnow: "#FFFFFF",
  paleSlate: "#D1D5DB",
  alabasterGrey: "#E5E7EB",
  platinum: "#F3F4F6",
  border: "#E5E7EB",

  // Semantic Common Colors
  success: "#16A34A",
  successHover: "#15803D",
  warning: "#F59E0B",
  error: "#DC2626",
  info: "#3B82F6",

  // Editorial & Legal
  editorialInk: "#111111",
  editorialMuted: "#777777",
  legalBg: "#FFFFFF",
  legalLink: "#1F4FD8",
  legalHeading: "#0C2370",
  legalMuted: "#777777",
  legalBorder: "#E5E7EB",

  // Overlays & Shadows
  overlayDark: "rgba(0, 0, 0, 0.45)",
  heroOverlayDark: "rgba(0, 0, 0, 0.72)",
} as const;

/**
 * Apply theme colors as CSS custom properties on :root.
 * Called by `applyTheme` in `src/theme/theme.ts` on initial load and theme toggle.
 */
export function applyThemeColors(mode: "dark" | "light" = "light"): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement.style;
  const isLight = mode === "light";

  // Brand tokens
  root.setProperty("--theme-primary", colors.primary);
  root.setProperty("--theme-primary-dark", colors.primaryDark);
  root.setProperty("--theme-primary-light", colors.primaryLight);
  root.setProperty("--theme-secondary", colors.secondary);
  root.setProperty("--theme-accent", colors.accent);
  root.setProperty("--theme-accent-mid", colors.accentMid);
  root.setProperty("--theme-peach", colors.peach);
  root.setProperty("--theme-soft-peach", colors.softPeach);
  root.setProperty("--theme-blush", colors.blush);
  root.setProperty("--theme-cream", colors.cream);
  root.setProperty("--theme-success", colors.success);
  root.setProperty("--theme-success-hover", colors.successHover);
  root.setProperty("--theme-surface-dark", colors.deepSpace);
  root.setProperty("--theme-warning", colors.warning);
  root.setProperty("--theme-danger", colors.error);
  root.setProperty("--theme-info", colors.info);
  root.setProperty("--theme-on-accent", colors.textInverse);
  root.setProperty(
    "--theme-gradient-brand",
    `linear-gradient(90deg, ${colors.primary} 0%, ${colors.primaryLight} 50%, ${colors.accent} 100%)`,
  );

  // Mode-specific semantic tokens
  root.setProperty(
    "--theme-background",
    isLight ? colors.cream : colors.deepSpace,
  );
  root.setProperty(
    "--theme-surface",
    isLight ? colors.brightSnow : colors.prussian,
  );
  root.setProperty(
    "--theme-surface-hover",
    isLight ? colors.platinum : colors.prussianSlate,
  );
  root.setProperty(
    "--theme-sidebar",
    isLight ? colors.brightSnow : colors.deepSpace,
  );
  root.setProperty(
    "--theme-border",
    isLight ? colors.border : colors.prussianSlate,
  );
  root.setProperty(
    "--theme-border-hover",
    isLight ? colors.paleSlate : colors.secondary,
  );
  root.setProperty(
    "--theme-foreground",
    isLight ? colors.textPrimary : colors.textInverse,
  );
  root.setProperty(
    "--theme-text-secondary",
    isLight ? colors.textSecondary : colors.paleSlate,
  );
  root.setProperty(
    "--theme-muted",
    isLight ? colors.textMuted : colors.coolSteel,
  );
  root.setProperty(
    "--theme-primary-glow",
    isLight ? "rgba(31, 79, 216, 0.08)" : "rgba(31, 79, 216, 0.25)",
  );
  root.setProperty(
    "--theme-glass-bg",
    isLight ? "rgba(255, 255, 255, 0.7)" : "rgba(10, 26, 79, 0.7)",
  );
  root.setProperty(
    "--theme-overlay",
    isLight ? colors.overlayDark : "rgba(0, 0, 0, 0.6)",
  );
  root.setProperty(
    "--theme-overlay-heavy",
    isLight ? colors.heroOverlayDark : "rgba(0, 0, 0, 0.85)",
  );
}
