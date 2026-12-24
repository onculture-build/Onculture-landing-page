import { useQuery } from "@tanstack/react-query";
import axios from "../axios";
export function useBillingRollout() {
  return useQuery({
    queryKey: ["billingRollout"],
    queryFn: async () =>
      (await axios.get("/billing/config")).data.data as {
        enabled: boolean;
        mode: "disabled" | "sandbox" | "live";
      },
    retry: false,
    staleTime: 0,
  });
}
export function useBillingEnabled() {
  const rollout = useBillingRollout();
  return rollout.isSuccess && rollout.data.enabled;
}
