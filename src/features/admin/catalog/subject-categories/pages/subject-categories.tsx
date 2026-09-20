import { CatalogManagementPage } from "@/features/admin/catalog/_components/catalog-management/catalog-management-page";
import { subjectCategoriesConfig } from "@/features/admin/catalog/_components/catalog-management/catalog-configs";

export default function AdminSubjectCategoriesPage() { return <CatalogManagementPage config={subjectCategoriesConfig} />; }
