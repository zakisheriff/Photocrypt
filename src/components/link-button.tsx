"use client";

import { GlassButton, type GlassButtonProps } from "@zakisheriff/liquid-glass";
import { useRouter } from "next/navigation";

/** A glass button that opens another page, as wide as the space it is in. */
export function LinkButton({ href, ...props }: GlassButtonProps & { href: string }) {
  const router = useRouter();
  return (
    <GlassButton
      type="button"
      role="link"
      {...props}
      style={{ width: "100%", ...props.style }}
      onClick={() => router.push(href)}
    />
  );
}
