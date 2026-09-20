import { CatalogManagementPage } from "@/features/admin/catalog/_components/catalog-management/catalog-management-page";
import { provincesConfig } from "@/features/admin/catalog/_components/catalog-management/catalog-configs";

export default function AdminProvincesPage() { return <CatalogManagementPage config={provincesConfig} />; }
