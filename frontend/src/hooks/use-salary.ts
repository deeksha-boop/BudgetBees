import { useEffect, useState } from "react";

const KEY = "bb_salary";
const DEFAULT = 50000;

export function getSalary(): number {
  if (typeof window === "undefined") return DEFAULT;
  const raw = Number(localStorage.getItem(KEY));
  return Number.isFinite(raw) && raw > 0 ? raw : DEFAULT;
}

export function setSalary(v: number) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, String(Math.max(0, Math.round(v))));
  window.dispatchEvent(new CustomEvent("bb:salary", { detail: v }));
}

export function useSalary(): number {
  const [salary, setS] = useState<number>(DEFAULT);
  useEffect(() => {
    setS(getSalary());
    const onChange = () => setS(getSalary());
    window.addEventListener("bb:salary", onChange);
    window.addEventListener("storage", onChange);
    return () => {
      window.removeEventListener("bb:salary", onChange);
      window.removeEventListener("storage", onChange);
    };
  }, []);
  return salary;
}
