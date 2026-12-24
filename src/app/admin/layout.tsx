import type { Metadata } from "next";
export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen"><div className="wrap max-w-5xl! py-10 md:py-16">{children}</div></div>;
}
