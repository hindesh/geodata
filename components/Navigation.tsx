"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { TreePine, Map, BarChart2, FileText, Workflow } from "lucide-react";

const navItems = [
  { href: "/", label: "Dashboard", icon: BarChart2 },
  { href: "/map", label: "Forest Map", icon: Map },
  { href: "/analysis", label: "NDVI Analysis", icon: TreePine },
  { href: "/carbon", label: "Carbon Model", icon: BarChart2 },
  { href: "/pipeline", label: "Pipeline", icon: Workflow },
  { href: "/reports", label: "Reports", icon: FileText },
];

export default function Navigation() {
  const pathname = usePathname();
  return (
    <nav className="bg-[#1a2e1a] text-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-14">
        <Link href="/" className="flex items-center gap-2 font-semibold text-base">
          <TreePine className="w-5 h-5 text-green-400" />
          <span className="text-green-300">GeoCarbon</span>
          <span className="text-white/60 text-xs font-normal ml-1">Monitor</span>
        </Link>
        <div className="flex items-center gap-1">
          {navItems.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm transition-colors ${
                pathname === href
                  ? "bg-green-700 text-white"
                  : "text-white/70 hover:text-white hover:bg-white/10"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}
