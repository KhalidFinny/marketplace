"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

const REDIRECT_DELAY_MS = 2000;

export function OrderAutoRedirect({ href }: { href: string }) {
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => {
      router.replace(href);
    }, REDIRECT_DELAY_MS);

    return () => clearTimeout(timer);
  }, [href, router]);

  return null;
}
