"use client";

import { css } from "styled-system/css";
import { localeLabels, type AppLocale } from "@/lib/i18n";
import { useI18n } from "@/components/i18n-provider";

const locales: AppLocale[] = ["en", "zh"];

export function LanguageToggle() {
  const { locale, setLocale } = useI18n();

  return (
    <div
      className={css({
        display: "inline-grid",
        gridTemplateColumns: "repeat(2, 1fr)",
        gap: "3px",
        rounded: "8px",
        border: "1px solid token(colors.line)",
        bg: "panel",
        p: "3px",
        // Reserve space for the outer edges of the two phone touch targets.
        mdDown: { gridTemplateColumns: "28px 28px", mx: "12px" }
      })}
      aria-label="Language"
    >
      {locales.map((item) => {
        const isSelected = item === locale;
        return (
          <button
            className={css({
              minW: { base: "44px", md: "28px" },
              h: { base: "44px", md: "24px" },
              rounded: "8px",
              border: "none",
              bg: isSelected ? "ink" : "transparent",
              mdDown: {
                display: "flex",
                alignItems: "center",
                my: "-11px",
                bg: "transparent",
                _first: { justifySelf: "end", justifyContent: "flex-end" },
                _last: { justifySelf: "start", justifyContent: "flex-start" }
              },
              color: isSelected ? "white" : "muted",
              cursor: "pointer",
              fontSize: "12px",
              fontWeight: 600,
              _hover: {
                color: isSelected ? "white" : "ink"
              },
              _focusVisible: {
                outline: "3px solid rgba(17, 97, 76, 0.18)",
                outlineOffset: "2px"
              }
            })}
            key={item}
            onClick={() => setLocale(item)}
            type="button"
            aria-pressed={isSelected}
          >
            <span
              className={css({
                mdDown: {
                  display: "grid",
                  placeItems: "center",
                  w: "28px",
                  h: "22px",
                  rounded: "8px",
                  bg: isSelected ? "ink" : "transparent"
                }
              })}
            >
              {localeLabels[item]}
            </span>
          </button>
        );
      })}
    </div>
  );
}
