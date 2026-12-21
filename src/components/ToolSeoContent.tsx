import { ChevronRight } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { ToolMetaPublic } from "@/tools/types";
import { buildGenericSeoContent, howToTitle as buildHowToTitle } from "@/tools/seo";
import { jsonFormatterSeoContent, type BilingualSeoContent } from "@/tools/json/seo";
import { cssMinifierSeoContent } from "@/tools/css-minifier/seo";
import { curlToCodeSeoContent } from "@/tools/curl-to-code/seo";
import { jsonPathSeoContent } from "@/tools/json-path/seo";
import { mockDataSeoContent } from "@/tools/mock-data/seo";
import { sqlFormatterSeoContent } from "@/tools/sql-formatter/seo";
import { logFormatterSeoContent } from "@/tools/log-formatter/seo";
import { userAgentSeoContent } from "@/tools/user-agent/seo";
import { cidrSeoContent } from "@/tools/cidr/seo";
import { chmodSeoContent } from "@/tools/chmod/seo";
import { hashSeoContent } from "@/tools/hash/seo";
import { passwordSeoContent } from "@/tools/password/seo";
import { uuidSeoContent } from "@/tools/uuid/seo";
import { slugifySeoContent } from "@/tools/slugify/seo";
import { baseEncodingsSeoContent } from "@/tools/base-encodings/seo";
import { cssUnitsSeoContent } from "@/tools/css-units/seo";

/**
 * Per-slug hand-written SEO content. Tools listed here get a curated section;
 * every other tool falls back to registry-derived content so all tool pages
 * ship visible, crawlable text.
 */
const SEO_CONTENT: Record<string, BilingualSeoContent> = {
  "json-formatter": jsonFormatterSeoContent,
  "css-minifier": cssMinifierSeoContent,
  "curl-to-code": curlToCodeSeoContent,
  "json-path": jsonPathSeoContent,
  "mock-data": mockDataSeoContent,
  "sql-formatter": sqlFormatterSeoContent,
  "log-formatter": logFormatterSeoContent,
  "user-agent": userAgentSeoContent,
  "cidr-subnet-calculator": cidrSeoContent,
  "chmod-calculator": chmodSeoContent,
  "hash-generator": hashSeoContent,
  "password-generator": passwordSeoContent,
  "uuid-generator": uuidSeoContent,
  "slugify": slugifySeoContent,
  "base-encodings": baseEncodingsSeoContent,
  "css-units": cssUnitsSeoContent,
};

export function getSeoContent(slug: string): BilingualSeoContent | null {
  return SEO_CONTENT[slug] ?? null;
}

export function ToolSeoContent({ tool, locale }: { tool: ToolMetaPublic; locale: Locale }) {
  const content = getSeoContent(tool.slug)?.[locale] ?? buildGenericSeoContent(tool, locale);
  const toolName = tool.name[locale];
  const longDescription = tool.longDescription?.[locale];
  const about = locale === "es" ? "acerca de" : "about";
  const howToTitle = buildHowToTitle(locale, toolName);
  const faqTitle = locale === "es" ? "Preguntas frecuentes" : "Frequently asked questions";

  return (
    <details className="group border-t border-border pt-3">
      <summary className="flex w-fit cursor-pointer list-none items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:text-foreground [&::-webkit-details-marker]:hidden">
        <ChevronRight className="size-3.5 transition-transform group-open:rotate-90" />
        {about} · {howToTitle.toLowerCase()} · {faqTitle.toLowerCase()}
      </summary>
      <div className="max-w-3xl space-y-5 py-4 text-sm leading-relaxed text-muted-foreground">
        {longDescription ? <p>{longDescription}</p> : null}
        <p>{content.intro}</p>
        {content.sections?.map((section) => (
          <div key={section.heading} className="space-y-2">
            <h2 className="text-foreground font-medium">{section.heading}</h2>
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            {section.example?.map((sample, index) => (
              <figure key={`${sample.label}-${index}`} className="space-y-1">
                <figcaption className="font-mono text-[11px] uppercase tracking-[0.14em]">
                  {sample.label}
                </figcaption>
                <pre className="overflow-x-auto rounded-md border border-border bg-muted/40 p-3 font-mono text-xs text-foreground">
                  <code>{sample.code}</code>
                </pre>
              </figure>
            ))}
          </div>
        ))}
        <div>
          <h2 className="text-foreground font-medium">{howToTitle}</h2>
          <ol className="mt-2 list-decimal space-y-1.5 pl-5">
            {content.howTo.map((step) => (
              <li key={step.name}>
                <span className="text-foreground">{step.name}.</span> {step.text}
              </li>
            ))}
          </ol>
        </div>
        <div>
          <h2 className="text-foreground font-medium">{faqTitle}</h2>
          <div className="mt-2 space-y-3">
            {content.faq.map((item) => (
              <div key={item.question}>
                <h3 className="text-foreground">{item.question}</h3>
                <p>{item.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </details>
  );
}
