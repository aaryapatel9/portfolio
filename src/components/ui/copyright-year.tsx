"use client";

import { useEffect, useState } from "react";

export function CopyrightYear({ initialYear }: { initialYear: number }) {
  const [year, setYear] = useState(initialYear);

  useEffect(() => {
    let timer: number;
    function refresh() {
      const now = new Date();
      setYear(now.getFullYear());
      const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      timer = window.setTimeout(refresh, midnight.getTime() - now.getTime());
    }
    refresh();
    return () => window.clearTimeout(timer);
  }, []);

  return <>{year}</>;
}
