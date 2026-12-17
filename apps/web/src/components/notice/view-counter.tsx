"use client";

import { useEffect } from "react";

// FN-031: 같은 브라우저에서 하루 1회만 조회수를 올린다 (API-002 호출)
export function NoticeViewCounter({ id }: { id: number }) {
  useEffect(() => {
    const key = `notice-view-${id}`;
    const today = new Date().toDateString();
    if (localStorage.getItem(key) === today) return;
    localStorage.setItem(key, today);
    fetch(`/api/notices/${id}`).catch(() => {});
  }, [id]);
  return null;
}
