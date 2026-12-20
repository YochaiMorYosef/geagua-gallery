import "server-only";
import type { Repo } from "./repo";
import { mockRepo } from "./mock";
import { supabaseRepo } from "./supabase";

export const dataMode = (): "mock" | "supabase" => (process.env.DATA_PROVIDER === "supabase" ? "supabase" : "mock");
export const repo = (): Repo => (dataMode() === "supabase" ? supabaseRepo : mockRepo);
export { OutOfStockError } from "./repo";
