import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdmin, supabaseServer } from "@/lib/auth";

export const metadata: Metadata = { title: "Logg inn", robots: { index: false, follow: false } };

async function login(form: FormData) {
  "use server";
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  const { error } = await (await supabaseServer()).auth.signInWithPassword({ email, password });
  if (error) redirect("/logg-inn?feil=1");
  redirect("/admin");
}

export default async function Page({ searchParams }: { searchParams: Promise<{ feil?: string }> }) {
  if (await getAdmin()) redirect("/admin");
  const { feil } = await searchParams;
  return (
    <div className="wrap page">
      <div className="panel" style={{ maxWidth: 420, margin: "40px auto" }}>
        <h1 className="ptitle" style={{ fontSize: 30 }}>Logg inn</h1>
        <p className="mute sm">For redaksjonen i Noxygamer.</p>
        {feil && <div className="notice" style={{ margin: "10px 0" }}>Feil e-post eller passord, eller kontoen har ikke admin-tilgang.</div>}
        <form action={login} className="revf">
          <label className="field">E-post<input type="email" name="email" required autoComplete="username" /></label>
          <label className="field">Passord<input type="password" name="password" required autoComplete="current-password" style={{ height: 44, borderRadius: 10, border: "2px solid var(--line)", padding: "0 12px" }} /></label>
          <button className="btn" type="submit">Logg inn</button>
        </form>
      </div>
    </div>
  );
}
