import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { useSearchParams } from "react-router-dom";

// Keep existing checkout sessions on their original origin during migration.
// Their signup token is deliberately never copied into a redirect URL.
export default function CentralAuthRedirect({
  path,
  children,
}: {
  path: "/login" | "/signup";
  children?: ReactNode;
}) {
  const [params] = useSearchParams();
  const [legacy, setLegacy] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (
      path === "/signup" &&
      sessionStorage.getItem("signup-checkout-token") &&
      children
    ) {
      setLegacy(true);
      return;
    }
    try {
      const url = new URL(
        path,
        import.meta.env.VITE_AUTH_URL || "https://auth.onculture.io",
      );
      for (const key of ["price", "orderId"]) {
        const value = params.get(key);
        if (value) url.searchParams.set(key, value);
      }
      window.location.replace(url.href);
    } catch {
      setFailed(true);
    }
  }, [path, params, children]);
  if (legacy) return children;
  return (
    <p role={failed ? "alert" : "status"}>
      {failed
        ? "Unable to open authentication. Please refresh to try again."
        : "Opening OnCulture authentication…"}
    </p>
  );
}
