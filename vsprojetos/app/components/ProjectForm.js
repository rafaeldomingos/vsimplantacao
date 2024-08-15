// components/ProjectForm.js
import React, { useState } from 'react';
import { saveAs } from 'file-saver';

const ProjectForm = () => {
  const [formData, setFormData] = useState({
    cnpj: "",
    cliente: "",
    projeto: "",
    tel1: "",
    tel2: "",
    email1: "",
    email2: "",
    contato1: "",
    contato2: "",
    logradouro: "",
    cidade_uf: "",
    situacao: "",
    atividade: ""
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const json = JSON.stringify(formData, null, 2);
    const blob = new Blob([json], { type: "application/json" });
    saveAs(blob, `/projetos/vsimplantacao/json/${formData.cliente || 'cliente'}.json`);
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* Renderização dos campos do formulário aqui */}
      <button type="submit">Salvar</button>
    </form>
  );
};

export default ProjectForm;

