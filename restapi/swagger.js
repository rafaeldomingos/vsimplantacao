const swaggerAutogen = require('swagger-autogen')();

const doc = {
  info: {
    title: 'API VsImplantação',
    description: 'API de sistema VsImplantação'
  },
	host: 'https://vsimplantacao.virtualsistemas.com.br'
};

const outputFile = './swagger-gerado.json';
const routes = ['./api.js'];

/* NOTE: If you are using the express Router, you must pass in the 'routes' only the 
root file where the route starts, such as index.js, app.js, routes.js, etc ... */

swaggerAutogen(outputFile, routes, doc);


