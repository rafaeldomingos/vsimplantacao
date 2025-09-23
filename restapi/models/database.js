const { Sequelize, DataTypes } = require('sequelize');

// Configuração da conexão com o banco de dados PostgreSQL
const sequelize = new Sequelize('vsimplantacao', 'virtual', 'virtual', {
  host: 'localhost',
  dialect: 'postgres',
});

// Modelo de Configurações
const Configuracao = sequelize.define('Configuracao', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  nome_sistema: {
    type: DataTypes.STRING,
    allowNull: false
  },
  idioma: {
    type: DataTypes.STRING,
    defaultValue: 'Português'
  },
  fuso_horario: {
    type: DataTypes.STRING,
    defaultValue: 'UTC'
  },
  dias_vencimento: {
    type: DataTypes.INTEGER,
    defaultValue: 30
  },
  dias_tolerancia: {
    type: DataTypes.INTEGER,
    defaultValue: 5
  },
  prioridades: {
    type: DataTypes.ARRAY(DataTypes.STRING)
  },
  templates_projeto: {
    type: DataTypes.ARRAY(DataTypes.STRING)
  },
  campos_personalizados: {
    type: DataTypes.ARRAY(DataTypes.STRING)
  },
  estados_tarefa: {
    type: DataTypes.ARRAY(DataTypes.STRING)
  },
  notificacoes: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  alertas: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  integracoes: {
    type: DataTypes.JSONB
  },
  automacao: {
    type: DataTypes.JSONB
  }
}, {
  tableName: 'configuracoes',
  timestamps: true
});

// Modelo de Projetos
const Projeto = sequelize.define('Projeto', {
  cnpj: {
    type: DataTypes.STRING,
    allowNull: false,
    primaryKey: true
  },
  cliente: DataTypes.STRING,
  projeto: DataTypes.STRING,
  tel1: DataTypes.STRING,
  tel2: DataTypes.STRING,
  email1: DataTypes.STRING,
  email2: DataTypes.STRING,
  contato1: DataTypes.STRING,
  contato2: DataTypes.STRING,
  logradouro: DataTypes.STRING,
  cidade_uf: DataTypes.STRING,
  atividade: DataTypes.STRING,
  protocolo_vsomnia: DataTypes.STRING,
  situacao: {
    type: DataTypes.INTEGER,
    defaultValue: 1
  },
  data_cadastro: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  data_ini: DataTypes.DATE,
  data_fim: DataTypes.DATE,
  form_json: DataTypes.JSONB,
  url_download: DataTypes.TEXT
}, {
  tableName: 'projetos',
  timestamps: false
});

// Modelo de Usuários
const Usuario = sequelize.define('Usuario', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  username: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  tipo: {
    type: DataTypes.STRING,
    allowNull: false
  },
  add_user: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  del_user: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  updated_user: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  add_proj: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  update_proj: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  status_proj: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  change_pass: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
}, {
  tableName: 'usuarios',
  timestamps: false
});

// Modelo de Formulários VsPhone
const FormularioVsPhone = sequelize.define('FormularioVsPhone', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  vsphone_comercial_vsgroup: DataTypes.TEXT,
  vsphone_range_ramais: DataTypes.TEXT,
  vsphone_modulos: DataTypes.TEXT,
  vsphone_qtd_ramais: DataTypes.INTEGER,
  vsphone_tipo_servidor: DataTypes.TEXT,
  vsphone_tipo_tronco: DataTypes.TEXT,
  vsphone_tipo_sinalizacao: DataTypes.TEXT,
  vsphone_ura: DataTypes.TEXT,
  vsphone_descricao_ura: DataTypes.TEXT,
  vsphone_horario_funcionamento_ura: DataTypes.TEXT,
  vsphone_operadora: DataTypes.TEXT,
  vsphone_sinalizacao: DataTypes.TEXT,
  vsphone_qtd_canais: DataTypes.INTEGER,
  vsphone_tipo_chamada: DataTypes.TEXT,
  vsphone_tipo_device: DataTypes.TEXT,
  vsphone_portabilidade: DataTypes.TEXT,
  vsphone_numeros_portados: DataTypes.TEXT,
  vsphone_usuarios: DataTypes.TEXT,
  vsphone_outras_informacoes: DataTypes.TEXT,
  vsphone_contato_tecnico: DataTypes.TEXT,
  vsphone_contato_principal: DataTypes.TEXT,
  vsphone_ambiente: DataTypes.TEXT,
  vsphone_ramal_nome_operador_fila: DataTypes.TEXT,
  vsphone_parametros_tempo_atendimento: DataTypes.TEXT,
  vsphone_horario_funcionamento: DataTypes.TEXT,
  vsphone_url_fluxo: DataTypes.TEXT
}, {
  tableName: 'formulario_vsphone',
  timestamps: false
});

// Exporta os modelos e o Sequelize
module.exports = {
  sequelize,
  Configuracao,
  Projeto,
  Usuario,
  FormularioVsPhone
};
