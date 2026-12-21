"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "@/i18n/navigation";

export function GlobalNavHotkeys() {
  const router = useRouter();
  const seqRef = useRef<{ key: string; time: number }>({ key: "", time: 0 });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const isEditable =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        (target && target.isContentEditable);
      if (isEditable) return;

      const now = Date.now();
      if (seqRef.current.key === "g" && now - seqRef.current.time < 700) {
        if (e.key === "h") {
          e.preventDefault();
          router.push("/");
          seqRef.current = { key: "", time: 0 };
          return;
        }
        if (e.key === "t") {
          e.preventDefault();
          router.push("/tools");
          seqRef.current = { key: "", time: 0 };
          return;
        }
        if (e.key === "c") {
          e.preventDefault();
          router.push("/category/encoders");
          seqRef.current = { key: "", time: 0 };
          return;
        }
      }

      if (e.key === "g") {
        seqRef.current = { key: "g", time: now };
      } else {
        seqRef.current = { key: "", time: 0 };
      }
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router]);

  return null;
}
