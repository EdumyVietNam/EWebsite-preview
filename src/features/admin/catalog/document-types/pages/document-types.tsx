import { CatalogManagementPage } from "@/features/admin/catalog/_components/catalog-management/catalog-management-page";
import { documentTypesConfig } from "@/features/admin/catalog/_components/catalog-management/catalog-configs";

export default function AdminDocumentTypesPage() { return <CatalogManagementPage config={documentTypesConfig} />; }
