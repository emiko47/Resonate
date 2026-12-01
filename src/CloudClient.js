import { createClient } from "@supabase/supabase-js";
export const cloudEnabled =
  process.env.NODE_ENV !== "test" &&
  process.env.REACT_APP_LOCAL_ONLY !== "true";
export const cloud = cloudEnabled
  ? createClient(
      process.env.REACT_APP_SUPABASE_URL ||
        "https://szftfiaoghrfrddmwtjf.supabase.co",
      process.env.REACT_APP_SUPABASE_PUBLISHABLE_KEY ||
        "sb_publishable_949umMQfFu47nlQ_mUeqBw_0TrkKQNx",
    )
  : null;
export function checked(result) {
  if (result.error) throw result.error;
  return result.data;
}
