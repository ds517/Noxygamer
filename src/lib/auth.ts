import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

/** Supabase-klient som leser og skriver innloggingscookies. */
export async function supabaseServer() {
  const jar = await cookies();
  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (list) => {
        try {
          for (const { name, value, options } of list) jar.set(name, value, options);
        } catch {
          // Kalt fra en serverkomponent: proxy.ts fornyer økten i stedet.
        }
      },
    },
  });
}

const admins = () => (process.env.ADMIN_EMAILS ?? "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);

/** Innlogget administrator, eller null. Bare e-poster i ADMIN_EMAILS har tilgang. */
export async function getAdmin() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) return null;
  const { data } = await (await supabaseServer()).auth.getUser();
  const email = data.user?.email?.toLowerCase();
  return email && admins().includes(email) ? data.user : null;
}

export async function requireAdmin() {
  const u = await getAdmin();
  if (!u) redirect("/logg-inn");
  return u;
}
