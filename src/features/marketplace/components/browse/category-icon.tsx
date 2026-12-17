import {
  Bike,
  Building2,
  Car,
  Gamepad2,
  Gift,
  Guitar,
  Hammer,
  Home,
  Laptop,
  LayoutGrid,
  type LucideIcon,
  Music,
  Palette,
  PawPrint,
  PencilRuler,
  Shirt,
  Sofa,
  Tag,
  Trees,
  Users,
  UsersRound,
} from "lucide-react";

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  Vehicles: Car,
  "Property Rentals": Home,
  Apparel: Shirt,
  Classifieds: Tag,
  Electronics: Laptop,
  Entertainment: Music,
  Family: Users,
  "Free Stuff": Gift,
  "Garden & Outdoor": Trees,
  Hobbies: Palette,
  "Home Goods": Sofa,
  "Home Improvement": Hammer,
  "Home Sales": Building2,
  "Musical Instruments": Guitar,
  "Office Supplies": PencilRuler,
  "Pet Supplies": PawPrint,
  "Sporting Goods": Bike,
  "Toys & Games": Gamepad2,
  "Buy and sell groups": UsersRound,
};

export function CategoryIcon({
  category,
  className = "h-4 w-4",
}: {
  category: string | null;
  className?: string;
}) {
  const Icon = category ? (CATEGORY_ICONS[category] ?? Tag) : LayoutGrid;
  return <Icon aria-hidden="true" className={className} />;
}
