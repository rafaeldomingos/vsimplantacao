import Breadcrumb from "@/components/Breadcrumbs/Breadcrumb";
import TableProj from "@/components/Tables/TableProj";

import { Metadata } from 'next';
export const metadata: Metadata = {
  title: "Pipeline status projeto",
  description: "Pipeline status projeto",
};

const TablesPage = () => {
  return (
    <>
      <Breadcrumb pageName="Pipeline" />

      <div className="flex flex-col gap-10">
        <TableProj />
      </div>
    </>
  );
};

export default TablesPage;
