import {
  Code2,
  Database,
  Gauge,
  Globe2,
  Layers,
  LifeBuoy,
  PenTool,
  Rocket,
  Server,
  ShoppingBag,
  Smartphone,
  type LucideIcon,
} from "lucide-react";

const iconMap: Record<string, LucideIcon> = {
  globe: Globe2,
  layers: Layers,
  "shopping-bag": ShoppingBag,
  smartphone: Smartphone,
  rocket: Rocket,
  "pen-tool": PenTool,
  server: Server,
  database: Database,
  gauge: Gauge,
  "life-buoy": LifeBuoy,
  code: Code2,
};

export function ServiceIcon({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  const Icon = iconMap[name] ?? Code2;
  return <Icon className={className} aria-hidden="true" />;
}
