import { CatalogManagementPage } from "@/features/admin/catalog/_components/catalog-management/catalog-management-page";
import { notificationTypesConfig } from "@/features/admin/catalog/_components/catalog-management/catalog-configs";

export default function AdminNotificationTypesPage() { return <CatalogManagementPage config={notificationTypesConfig} />; }
