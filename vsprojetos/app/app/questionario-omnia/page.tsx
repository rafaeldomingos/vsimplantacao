import Breadcrumb from "@/components/Breadcrumbs/Breadcrumb";
import Formulario from "@/components/fomularios/FormularioInicial";  // Importando o componente de formulário

import { Metadata } from "next";
export const metadata: Metadata = {
  title: "Formularios",
  description: "Formularios",
  // other metadata
};

const TablesPage = () => {
  return (
    <>
      <Breadcrumb pageName="Formularios de produtos para implantação" />

      <div className="flex flex-col gap-10">
        <Formulario /> {/* Inserindo o componente de formulário */}
      </div>
    </>
  );
};

export default TablesPage;
