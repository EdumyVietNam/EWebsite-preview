import { CatalogManagementPage } from "@/features/admin/catalog/_components/catalog-management/catalog-management-page";
import { voucherTypesConfig } from "@/features/admin/catalog/_components/catalog-management/catalog-configs";

export default function AdminVoucherTypesPage() { return <CatalogManagementPage config={voucherTypesConfig} />; }
