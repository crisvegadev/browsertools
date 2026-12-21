"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "./ui/Button";

// Umami's tracker skips every event while this localStorage key is set.
const UMAMI_DISABLED_KEY = "umami.disabled";

export function AnalyticsOptOut() {
  const t = useTranslations("privacy");
  const [disabled, setDisabled] = useState<boolean | null>(null);

  useEffect(() => {
    try {
      setDisabled(window.localStorage.getItem(UMAMI_DISABLED_KEY) !== null);
    } catch {
      setDisabled(false);
    }
  }, []);

  const toggle = () => {
    try {
      if (disabled) {
        window.localStorage.removeItem(UMAMI_DISABLED_KEY);
      } else {
        window.localStorage.setItem(UMAMI_DISABLED_KEY, "1");
      }
      setDisabled(!disabled);
    } catch (error) {
      console.warn("Could not update analytics preference", error);
    }
  };

  if (disabled === null) return null;

  return (
    <div className="mt-4 flex flex-wrap items-center gap-3">
      <Button variant="outline" size="sm" onClick={toggle} aria-pressed={disabled}>
        {disabled ? t("optOut.enable") : t("optOut.disable")}
      </Button>
      <span className="text-[13px] text-muted-foreground" role="status">
        {disabled ? t("optOut.statusOff") : t("optOut.statusOn")}
      </span>
    </div>
  );
}
