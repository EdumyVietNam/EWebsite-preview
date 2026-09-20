import { CatalogManagementPage } from "@/features/admin/catalog/_components/catalog-management/catalog-management-page";
import { tagsConfig } from "@/features/admin/catalog/_components/catalog-management/catalog-configs";

export default function AdminTagsPage() { return <CatalogManagementPage config={tagsConfig} />; }
