import { cookies } from "next/headers";
import vi from "@/messages/vi.json";
import en from "@/messages/en.json";

export type Locale = "vi" | "en";

const dictionaries: Record<Locale, typeof vi> = {
  vi,
  en,
};

export async function getLocale(): Promise<Locale> {
  const c = (await cookies()).get("NEXT_LOCALE")?.value;
  return c === "en" ? "en" : "vi";
}

export type Translator = (key: string) => string;

export function getTranslator(locale: Locale): Translator {
  const dict = dictionaries[locale] ?? dictionaries.vi;
  return function t(key: string): string {
    const parts = key.split(".");
    let cur: unknown = dict;
    for (const p of parts) {
      cur = (cur as Record<string, unknown>)?.[p];
    }
    return typeof cur === "string" ? cur : key;
  };
}
