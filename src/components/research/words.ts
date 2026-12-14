import { useI18n } from "@/components/i18n-provider";
import { money, type Evidence } from "@/lib/research/book";

const zh: Record<string, string> = {
  House: "独立屋",
  Apartment: "公寓",
  Townhouse: "联排别墅",
  Villa: "单层别墅",
  Land: "土地",
  Other: "其他",
  Watching: "关注中",
  Inspecting: "看房中",
  Shortlisted: "已入围",
  Passed: "已排除",
  Listing: "房源广告",
  Agent: "中介回复",
  Inspection: "看房记录",
  Document: "文件",
  Note: "个人笔记",
  "Offers from": "报价起点",
  "Asking price": "要价",
  Indicative: "参考价",
  "Other guide": "其他指导价"
};
export function useWords() {
  const { locale } = useI18n();
  const t = (english: string, chinese: string) => (locale === "en" ? english : chinese);
  const term = (s: string) => (locale === "en" ? s : (zh[s] ?? s));
  const date = (day: string) =>
    new Date(day + "T00:00:00Z").toLocaleDateString(locale === "en" ? "en-AU" : "zh-CN", {
      timeZone: "UTC",
      day: "numeric",
      month: "short",
      ...(day.slice(0, 4) !== new Date().getFullYear().toString()
        ? { year: "numeric" as const }
        : {})
    });
  const price = (e?: Evidence) => (e?.guide ? money(e.guide) : t("Price unknown", "价格待确认"));
  return { locale, t, term, date, price };
}
