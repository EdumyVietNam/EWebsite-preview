import { CatalogManagementPage } from "@/features/admin/catalog/_components/catalog-management/catalog-management-page";
import { levelsConfig } from "@/features/admin/catalog/_components/catalog-management/catalog-configs";

export default function AdminLevelsPage() { return <CatalogManagementPage config={levelsConfig} />; }
