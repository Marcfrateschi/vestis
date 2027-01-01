import { createClient } from "@supabase/supabase-js";
import { DEMO_MODE, HAS_SUPABASE, SUPABASE_ANON_KEY, SUPABASE_URL } from "./config.js";
import { createDemoClient } from "./demo.js";

function missingClient() {
  const error = { message: "The Lewk is missing Supabase configuration." };
  const fail = async () => ({ data: { session: null, user: null }, error });
  return {
    auth: {
      getSession: fail,
      getUser: fail,
      signUp: fail,
      signInWithPassword: fail,
      resetPasswordForEmail: fail,
      signOut: async () => ({ error: null }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
    },
    from: () => ({
      select: () => missingClient().from(),
      insert: () => missingClient().from(),
      update: () => missingClient().from(),
      delete: () => missingClient().from(),
      eq: () => missingClient().from(),
      order: () => missingClient().from(),
      maybeSingle: async () => ({ data: null, error }),
      single: async () => ({ data: null, error }),
      then: (resolve) => resolve({ data: null, error }),
    }),
    storage: {
      from: () => ({
        upload: async () => ({ error }),
        getPublicUrl: () => ({ data: { publicUrl: "" } }),
        createSignedUrl: async () => ({ data: { signedUrl: "" }, error }),
        remove: async () => ({ data: null, error }),
      }),
    },
  };
}

export const supabase = DEMO_MODE
  ? createDemoClient()
  : HAS_SUPABASE
    ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    : missingClient();
