import { CatalogManagementPage } from "@/features/admin/catalog/_components/catalog-management/catalog-management-page";
import { instructorRequirementsConfig } from "@/features/admin/catalog/_components/catalog-management/catalog-configs";

export default function AdminInstructorRequirementsPage() { return <CatalogManagementPage config={instructorRequirementsConfig} />; }
