"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export function RifreskoNjoftimet() {
  const router = useRouter();
  useEffect(() => {
    const timer = window.setInterval(() => router.refresh(), 10000);
    return () => window.clearInterval(timer);
  }, [router]);
  return <p className="small">Inbox-i kontrollohet automatikisht çdo 10 sekonda kur ka internet.</p>;
}
