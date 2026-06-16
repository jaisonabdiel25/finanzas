"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";

export function UrlDateInput({
  paramName,
  ariaLabel,
}: {
  paramName: string;
  ariaLabel: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const value = searchParams.get(paramName) ?? "";

  function onChange(event: React.ChangeEvent<HTMLInputElement>) {
    const params = new URLSearchParams(searchParams.toString());
    const next = event.target.value;
    if (next) params.set(paramName, next);
    else params.delete(paramName);
    params.delete("page");
    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname);
  }

  return (
    <Input
      type="date"
      aria-label={ariaLabel}
      defaultValue={value}
      onChange={onChange}
      className="w-full sm:w-40"
    />
  );
}
