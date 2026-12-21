import { getRequestConfig } from "next-intl/server";
import { routing } from "./routing";
import type { Locale } from "./config";

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = (routing.locales as readonly string[]).includes(requested ?? "")
    ? (requested as Locale)
    : routing.defaultLocale;

  const [
    site,
    nav,
    home,
    categories,
    tools,
    common,
    footer,
    notFound,
    about,
    privacy,
    error,
  ] = await Promise.all([
    import(`../../messages/${locale}/site.json`).then((m) => m.default),
    import(`../../messages/${locale}/nav.json`).then((m) => m.default),
    import(`../../messages/${locale}/home.json`).then((m) => m.default),
    import(`../../messages/${locale}/categories.json`).then((m) => m.default),
    import(`../../messages/${locale}/tools.json`).then((m) => m.default),
    import(`../../messages/${locale}/common.json`).then((m) => m.default),
    import(`../../messages/${locale}/footer.json`).then((m) => m.default),
    import(`../../messages/${locale}/404.json`).then((m) => m.default),
    import(`../../messages/${locale}/about.json`).then((m) => m.default),
    import(`../../messages/${locale}/privacy.json`).then((m) => m.default),
    import(`../../messages/${locale}/error.json`).then((m) => m.default),
  ]);
  const messages = {
    site,
    nav,
    home,
    categories,
    tools,
    common,
    footer,
    "404": notFound,
    about,
    privacy,
    error,
  };

  return { locale, messages };
});
