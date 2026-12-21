"use client";

import { useEffect } from "react";

const ERROR_STYLES = {
  body: {
    margin: 0,
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "2rem",
    background: "#09090b",
    color: "#fafafa",
    fontFamily:
      "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
  } as React.CSSProperties,
  icon: {
    width: 56,
    height: 56,
    borderRadius: "9999px",
    background: "rgba(239,68,68,0.12)",
    border: "1px solid rgba(239,68,68,0.4)",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#f87171",
    fontSize: 28,
    lineHeight: 1,
    marginBottom: 20,
  } as React.CSSProperties,
  digest: {
    fontSize: 12,
    color: "#a1a1aa",
    fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
    margin: "0 0 20px",
  } as React.CSSProperties,
  button: {
    background: "#fafafa",
    color: "#09090b",
    border: 0,
    padding: "10px 18px",
    borderRadius: 8,
    fontWeight: 600,
    cursor: "pointer",
  } as React.CSSProperties,
  link: {
    background: "transparent",
    color: "#fafafa",
    border: "1px solid #3f3f46",
    padding: "10px 18px",
    borderRadius: 8,
    fontWeight: 600,
    textDecoration: "none",
  } as React.CSSProperties,
} as const;

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") {
      console.error("[browsertools] global error:", error);
    }
  }, [error]);

  const isSpanish =
    typeof navigator !== "undefined" && navigator.language?.toLowerCase().startsWith("es");
  const copy = isSpanish
    ? {
        title: "Algo salió mal",
        desc: "Ocurrió un error inesperado al cargar la página.",
        retry: "Reintentar",
        home: "Inicio",
        digest: "ID del error",
      }
    : {
        title: "Something went wrong",
        desc: "An unexpected error occurred while loading this page.",
        retry: "Try again",
        home: "Home",
        digest: "Error ID",
      };

  return (
    <html lang={isSpanish ? "es" : "en"}>
      <body style={ERROR_STYLES.body}>
        <div style={{ maxWidth: 420, textAlign: "center" }}>
          <div
            style={ERROR_STYLES.icon}
            aria-hidden
          >
            !
          </div>
          <h1 style={{ fontSize: 24, fontWeight: 700, margin: "0 0 8px" }}>{copy.title}</h1>
          <p style={{ fontSize: 14, color: "#a1a1aa", margin: "0 0 20px" }}>{copy.desc}</p>
          {error.digest ? (
            <p style={ERROR_STYLES.digest}>
              {copy.digest}: {error.digest}
            </p>
          ) : null}
          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={reset}
              style={ERROR_STYLES.button}
            >
              {copy.retry}
            </button>
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a
              href="/"
              style={ERROR_STYLES.link}
            >
              {copy.home}
            </a>
          </div>
        </div>
      </body>
    </html>
  );
}
