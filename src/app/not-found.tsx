import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap page"><div className="empty" style={{ marginTop: 30 }}><h1 style={{ fontSize: 26 }}>Fant ikke siden</h1><p>Siden finnes ikke, eller den er flyttet.</p><p><Link className="btn" href="/">Til forsiden</Link></p></div></div>
  );
}
