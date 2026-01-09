import swaggerJsdoc from 'swagger-jsdoc';
import { env } from './env';

const options: swaggerJsdoc.Options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'RuDo Wealth Expense Splitter API',
            version: '1.0.0',
            description: 'API documentation for the Expense Splitter application',
            contact: {
                name: 'API Support',
                email: 'support@rudowealth.com',
            },
        },
        servers: [
            {
                url: `http://localhost:${env.PORT}/api/${env.API_VERSION}`,
                description: 'Development server',
            },
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                },
            },
        },
        security: [
            {
                bearerAuth: [],
            },
        ],
    },
    apis: ['./src/routes/*.ts', './src/controllers/*.ts'], // Path to the API docs
};

export const specs = swaggerJsdoc(options);
