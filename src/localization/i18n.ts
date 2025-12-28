// src/localization/i18n.ts
import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import translationEN from "./language/en/translation.json";
import translationES from "./language/es/translation.json";

export const resources = {
  en: { translation: translationEN },
  es: { translation: translationES },
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: "en", // default language
    fallbackLng: "en",
    interpolation: { escapeValue: false },
    debug: true,
  });

export default i18n;