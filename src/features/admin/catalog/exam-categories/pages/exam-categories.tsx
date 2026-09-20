import { CatalogManagementPage } from "@/features/admin/catalog/_components/catalog-management/catalog-management-page";
import { examCategoriesConfig } from "@/features/admin/catalog/_components/catalog-management/catalog-configs";

export default function AdminExamCategoriesPage() { return <CatalogManagementPage config={examCategoriesConfig} />; }
