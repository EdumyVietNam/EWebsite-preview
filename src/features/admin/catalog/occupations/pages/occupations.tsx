import { CatalogManagementPage } from "@/features/admin/catalog/_components/catalog-management/catalog-management-page";
import { occupationsConfig } from "@/features/admin/catalog/_components/catalog-management/catalog-configs";

export default function AdminOccupationsPage() { return <CatalogManagementPage config={occupationsConfig} />; }
