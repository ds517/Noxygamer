import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { logout } from "./actions";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const u = await requireAdmin();
  return (
    <div className="wrap page admin">
      <div className="anav">
        <b>Admin</b>
        <Link href="/admin">Oversikt</Link>
        <Link href="/admin/artikler">Artikler</Link>
        <Link href="/admin/produkter">Produkter</Link>
        <Link href="/admin/butikker">Butikker og feeder</Link>
        <Link href="/admin/avstemninger">Avstemninger</Link>
        <span className="mute sm" style={{ marginLeft: "auto" }}>{u.email}</span>
        <form action={logout}><button className="btn ghost sm2" type="submit">Logg ut</button></form>
      </div>
      {children}
    </div>
  );
}
