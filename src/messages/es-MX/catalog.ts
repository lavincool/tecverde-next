import type { ReportPriority } from "@/features/reports/enums";

export const initialCategories = [
  {
    slug: "restroom-paper",
    name: "Baño sin papel",
    iconKey: "toilet-paper",
    defaultPriority: "normal",
  },
  {
    slug: "restroom-water",
    name: "Baño sin agua",
    iconKey: "droplet-off",
    defaultPriority: "high",
  },
  { slug: "water-leak", name: "Fuga de agua", iconKey: "droplets", defaultPriority: "high" },
  { slug: "drying-tree", name: "Árbol secándose", iconKey: "tree", defaultPriority: "normal" },
  {
    slug: "full-bins",
    name: "Botes de basura llenos",
    iconKey: "trash",
    defaultPriority: "normal",
  },
  {
    slug: "broken-light",
    name: "Luminaria fundida",
    iconKey: "lightbulb-off",
    defaultPriority: "normal",
  },
  {
    slug: "damaged-furniture",
    name: "Mobiliario dañado",
    iconKey: "armchair",
    defaultPriority: "normal",
  },
  {
    slug: "air-conditioning",
    name: "Aire acondicionado con falla",
    iconKey: "air-vent",
    defaultPriority: "normal",
  },
  { slug: "other", name: "Otro", iconKey: "circle-help", defaultPriority: "normal" },
] as const satisfies readonly {
  slug: string;
  name: string;
  iconKey: string;
  defaultPriority: ReportPriority;
}[];

/**
 * Proposed zones for a typical campus, pending review by the campus. Keep the existing slugs:
 * printed short links (`?building=library`) and tests depend on them. Admins can rename,
 * reorder or deactivate any zone from the catalog page.
 */
export const initialBuildings = [
  { slug: "building-a", name: "Edificio A (aulas)", shortName: "Edificio A" },
  { slug: "building-b", name: "Edificio B (aulas)", shortName: "Edificio B" },
  { slug: "building-c", name: "Edificio C (aulas)", shortName: "Edificio C" },
  { slug: "labs", name: "Laboratorios y talleres", shortName: "Laboratorios" },
  { slug: "library", name: "Biblioteca", shortName: "Biblioteca" },
  { slug: "admin-offices", name: "Oficinas administrativas", shortName: "Oficinas" },
  { slug: "auditorium", name: "Auditorio", shortName: "Auditorio" },
  { slug: "cafeteria", name: "Cafetería", shortName: "Cafetería" },
  { slug: "gym", name: "Gimnasio", shortName: "Gimnasio" },
  { slug: "courts", name: "Canchas deportivas", shortName: "Canchas" },
  { slug: "plaza", name: "Explanada y plaza central", shortName: "Explanada" },
  { slug: "green-areas", name: "Áreas verdes y jardines", shortName: "Áreas verdes" },
  { slug: "parking", name: "Estacionamiento", shortName: "Estacionamiento" },
  { slug: "other", name: "Otro lugar", shortName: "Otro lugar" },
] as const;
