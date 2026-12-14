import { defineConfig } from "@pandacss/dev";

export default defineConfig({
  preflight: true,
  jsxFramework: "react",
  include: ["./src/**/*.{ts,tsx}"],
  exclude: [],
  outdir: "styled-system",
  theme: {
    extend: {
      semanticTokens: {
        spacing: {
          space4: { value: "4px" },
          space8: { value: "8px" },
          space12: { value: "12px" },
          space16: { value: "16px" },
          space24: { value: "24px" }
        },
        colors: {
          bg: { value: "#f5f5f4" },
          panel: { value: "#ffffff" },
          ink: { value: "#17181a" },
          "ink-2": { value: "#55585e" },
          "ink-3": { value: "#6e7177" },
          line: { value: "#e7e7e5" },
          accent: { value: "#1f5c4a" },
          "accent-soft": { value: "#e8f0ec" },
          amber: { value: "#9a5b0f" },
          "amber-soft": { value: "#fbf1e3" },
          red: { value: "#a33a2b" },
          "red-soft": { value: "#fbeceb" }
        },
        fontSizes: {
          body: { value: "14px" },
          title: { value: "24px" },
          caption: { value: "12px" },
          meta: { value: "13px" },
          emphasis: { value: "15px" },
          display: { value: "30px" }
        },
        fontWeights: {
          normal: { value: "400" },
          medium: { value: "500" },
          semibold: { value: "600" }
        },
        radii: { sheet: { value: "10px" } },
        shadows: {
          hairline: { value: "0 0 0 1px rgba(23,24,26,.045),0 1px 2px rgba(23,24,26,.08)" }
        }
      },
      tokens: {
        colors: {
          canvas: { value: "#f5f6f3" },
          muted: { value: "#68727a" },
          eucalyptus: { value: "#11614c" },
          ocean: { value: "#2662d9" },
          rose: { value: "#b42318" }
        },
        radii: {
          panel: { value: "8px" },
          control: { value: "6px" }
        },
        shadows: {
          soft: { value: "0 18px 52px rgba(23, 27, 31, 0.08)" }
        }
      }
    }
  }
});
