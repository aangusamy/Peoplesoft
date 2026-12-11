import { Linkedin, Mail, MapPin, Phone } from "lucide-react";
import { site } from "@/lib/site";

/** The configured contact details from lib/site.ts. Renders nothing for empty values. */
export default function ContactDetails({ className = "", inverted = false }: { className?: string; inverted?: boolean }) {
  const rows = [
    site.email && { icon: Mail, label: site.email, href: `mailto:${site.email}` },
    site.phone && { icon: Phone, label: site.phone, href: `tel:${site.phone.replace(/[^+\d]/g, "")}` },
    site.linkedin && { icon: Linkedin, label: "LinkedIn", href: site.linkedin },
    site.location && { icon: MapPin, label: site.location, href: "" },
  ].filter(Boolean) as { icon: typeof Mail; label: string; href: string }[];
  if (!rows.length) return null;
  const text = inverted ? "text-white/80 hover:text-white" : "text-ink hover:text-cobalt";
  return (
    <ul className={`space-y-3 ${className}`}>
      {rows.map(({ icon: Icon, label, href }) => (
        <li key={label} className="flex items-center gap-3 text-[15px]">
          <Icon className={`h-4 w-4 shrink-0 ${inverted ? "text-cobalt-light" : "text-cobalt"}`} strokeWidth={1.75} aria-hidden />
          {href ? (
            <a href={href} className={text} {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
              {label}
            </a>
          ) : (
            <span className={inverted ? "text-white/80" : "text-ink"}>{label}</span>
          )}
        </li>
      ))}
    </ul>
  );
}
