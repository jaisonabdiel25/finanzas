import {
  LayoutDashboardIcon,
  ArrowDownCircleIcon,
  ArrowUpCircleIcon,
  ArrowLeftRightIcon,
  TagsIcon,
  UserIcon,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboardIcon },
  { href: "/ingresos", label: "Ingresos", icon: ArrowDownCircleIcon },
  { href: "/gastos", label: "Gastos", icon: ArrowUpCircleIcon },
  { href: "/transacciones", label: "Transacciones", icon: ArrowLeftRightIcon },
  { href: "/categorias", label: "Categorías", icon: TagsIcon },
  { href: "/perfil", label: "Perfil", icon: UserIcon },
];
