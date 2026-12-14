import { css, cva } from "styled-system/css";
export const button = cva({
  base: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "space4",
    fontWeight: "medium",
    cursor: "pointer",
    rounded: "7px",
    fontSize: "meta",
    minH: "29px",
    px: "10px",
    py: "4px",
    _disabled: { opacity: 0.5, cursor: "not-allowed" }
  },
  variants: {
    size: {
      navigation: { minW: { base: "44px", md: "24px" }, minH: { base: "44px", md: "29px" } },
      touch: { minH: "44px", minW: "44px", fontSize: "body" },
      full: { width: "100%", minH: "44px", fontSize: "emphasis", fontWeight: "semibold" }
    },
    tone: {
      danger: { bg: "red", color: "panel", _hover: { bg: "#822b21" } },
      solid: { color: "panel", bg: "ink", _hover: { bg: "ink-2" } },
      outline: {
        bg: "panel",
        border: "1px solid token(colors.line)",
        _hover: { bg: "bg" },
        "&[aria-pressed=true]": { bg: "accent-soft", borderColor: "accent" }
      },
      link: { color: "accent", px: "0", _hover: { textDecoration: "underline" } }
    }
  },
  defaultVariants: { tone: "link" }
});
export const pill = cva({
  base: { fontSize: "caption", px: "7px", py: "1px", rounded: "full", whiteSpace: "nowrap" },
  variants: {
    tone: {
      neutral: { color: "ink-2", bg: "bg" },
      amber: { color: "amber", bg: "amber-soft" },
      red: { color: "red", bg: "red-soft" },
      green: { color: "accent", bg: "accent-soft" }
    }
  },
  defaultVariants: { tone: "neutral" }
});
export const card = cva({
  base: { bg: "panel", rounded: "sheet", shadow: "hairline", minW: 0 },
  variants: { pad: { yes: { p: "space16" }, no: { overflow: "hidden" } } },
  defaultVariants: { pad: "yes" }
});
export const solid = button({ tone: "solid" }),
  outline = button({ tone: "outline" }),
  link = button({ tone: "link" }),
  navigation = button({ tone: "link", size: "navigation" });
export const root = css({
  bg: "bg",
  color: "ink",
  height: "100dvh",
  display: "flex",
  flexDir: "column",
  fontSize: "body",
  lineHeight: "1.45",
  fontVariantNumeric: "tabular-nums",
  overflowWrap: "anywhere",
  "& :is(h1,h2,h3,strong,th,b) ": { fontWeight: "semibold" },
  "& :is(h1,h2,h3)": { lineHeight: 1.22, letterSpacing: "-.025em" },
  "& h1": { fontSize: "title" },
  "& h2": { fontSize: "emphasis" },
  "& :is(button,select,summary)": { cursor: "pointer" },
  "& :is(input:not([type=checkbox],[type=radio]),textarea,select)": {
    p: "8px 10px",
    border: "1px solid token(colors.line)",
    rounded: "7px",
    width: "100%",
    minW: 0,
    bg: "panel",
    color: "ink",
    fontWeight: "normal"
  },
  "& select[name=link]": {
    textOverflow: "ellipsis",
    paddingInlineEnd: "space16",
    minHeight: "44px"
  },
  "& :focus-visible": { outline: "2px solid token(colors.accent)", outlineOffset: "1px" },
  "& small": { color: "ink-3", fontSize: "caption" }
});
export const line = css({ display: "flex", gap: "space8", alignItems: "center", minW: 0 });
export const wrap = css({ display: "flex", gap: "space8", alignItems: "center", flexWrap: "wrap" });
export const metadata = css({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: "space4",
  "& > span + span": {
    display: "inline-flex",
    alignItems: "center",
    gap: "space4",
    _before: { content: '"·"' }
  }
});
export const split = css({
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  gap: "space8",
  flexWrap: "wrap"
});
export const stack = css({
  display: "flex",
  flexDir: "column",
  gap: "space12",
  minW: 0,
  _hidden: { display: "none" }
});
export const pair = css({
  display: "grid",
  gridTemplateColumns: "repeat(2,minmax(0,1fr))",
  gap: "space8"
});
export const sub = css({ color: "ink-2", fontSize: "meta" });
export const field = css({
  display: "grid",
  gap: "space4",
  minW: 0,
  flex: 1,
  color: "ink-2",
  fontWeight: "medium",
  fontSize: "meta"
});
export const error = css({ color: "red", bg: "red-soft", padding: "10px", rounded: "7px" });
export const source = css({
  borderTop: "1px solid token(colors.line)",
  py: "12px",
  display: "grid",
  gap: "space4",
  whiteSpace: "pre-wrap"
});
export const modal = css({
  m: "auto",
  color: "ink",
  bg: "panel",
  width: "min(510px,94vw)",
  maxH: "91dvh",
  p: "space12",
  overflow: "hidden",
  "&[open]": { display: "flex", flexDir: "column" },
  rounded: "sheet",
  shadow: "lg",
  _backdrop: { bg: "rgba(23,24,26,.27)" }
});
export const desktop = css({ display: { base: "none", md: "block" } }),
  mobile = css({ display: { md: "none" } });
export const body = css({
  display: "flex",
  flex: 1,
  minH: 0,
  pb: { base: "calc(62px + env(safe-area-inset-bottom))", md: 0 }
});
export const nav = css({
  display: "flex",

  gap: "space4",
  position: { base: "fixed", md: "static" },
  bottom: 0,
  left: 0,
  right: 0,
  zIndex: 2,
  bg: { base: "panel", md: "transparent" },
  p: { base: "6px 4px calc(6px + env(safe-area-inset-bottom))", md: 0 },
  borderTop: { base: "1px solid token(colors.line)", md: 0 }
});
export const item = css({
  display: "flex",
  flex: { base: 1, md: "initial" },
  alignItems: "center",
  flexDir: { base: "column", md: "row" },
  fontSize: { base: "caption", md: "body" },
  color: "ink-2",
  gap: { base: "space4", md: "space8" },
  p: "7px 9px",
  rounded: "7px",
  _hover: { bg: "bg" },
  "&[aria-current=page]": { bg: { md: "accent-soft" }, color: "ink", fontWeight: "medium" }
});
export const column = css({
  display: "flex",
  flexDir: "column",
  bg: "panel",
  borderRight: "1px solid token(colors.line)",
  flexShrink: 0,
  w: { base: "100%", lg: "28%", xl: "320px" },
  minW: 0
});
export const row = css({
  display: "block",
  width: "100%",
  textAlign: "left",
  p: "8px 12px",
  borderBottom: "1px solid token(colors.line)",
  _hover: { bg: "bg" },
  "&[aria-current=true]": { bg: "accent-soft", boxShadow: "inset 2px 0 token(colors.accent)" }
});
export const trim = css({
  lineClamp: 2,
  overflow: "hidden",
  flex: 1,
  minW: 0
});
export const dot = cva({
  base: { display: "inline-block", borderRadius: "full", boxSize: "7px", flexShrink: 0 },
  variants: {
    stage: {
      Watching: { bg: "#497de4" },
      Shortlisted: { bg: "#38916c" },
      Inspecting: { bg: "#db8b26" },
      Passed: { bg: "#b5b6b9" }
    }
  }
});
export const label = css({
  color: "ink-3",
  fontSize: "caption",
  letterSpacing: ".05em",
  fontWeight: "medium",
  textTransform: "uppercase",
  p: "9px 12px 5px"
});
export const detail = css({
  flex: 1,
  minW: 0,
  overflowY: "auto",
  px: { base: "space16", lg: "space16", xl: "space24" },
  scrollPaddingBottom: "space8",
  pt: { base: "12px", md: "space16" },
  pb: { base: "90px", md: "16px" }
});
export const check = css({ borderTop: "1px solid token(colors.line)", p: "12px 16px" });
export const price = css({ fontSize: "display", fontWeight: "semibold", letterSpacing: "-.035em" });
export const fab = css({
  position: { base: "fixed", md: "static" },
  flexShrink: 0,
  bottom: { base: "calc(78px + env(safe-area-inset-bottom))", md: 0 },
  right: { base: "16px", md: "auto" },
  alignSelf: "flex-end",
  mt: "auto",
  width: { md: "full" },
  boxShadow: "0 4px 20px #17181a10",
  bg: { base: "ink", md: "panel" },
  color: { base: "panel", md: "ink-3" },
  rounded: { base: "full", md: "sheet" },
  border: "1px solid token(colors.line)",
  p: "11px 16px"
});
export const cell = css({
  textAlign: "left",
  verticalAlign: "top",
  p: "14px",
  borderBottom: "1px solid token(colors.line)"
});
export const scroll = css({ overflow: "auto", bg: "panel", rounded: "sheet", shadow: "hairline" });
