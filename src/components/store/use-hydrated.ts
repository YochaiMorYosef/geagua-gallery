"use client";
import { useSyncExternalStore } from "react";

const noop = () => () => {};
/** true only on the client after hydration — avoids SSR/localStorage cart mismatches. */
export const useHydrated = () => useSyncExternalStore(noop, () => true, () => false);
