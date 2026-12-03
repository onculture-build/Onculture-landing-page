import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

export default function CentralAuthRedirect({
  path,
}: {
  path: "/login";
}) {
  const [params] = useSearchParams();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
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
  }, [path, params]);
  return (
    <p role={failed ? "alert" : "status"}>
      {failed
        ? "Unable to open authentication. Please refresh to try again."
        : "Opening OnCulture authentication…"}
    </p>
  );
}
