import cors from "@fastify/cors";
import swagger from "@fastify/swagger";
import swaggerUi from "@fastify/swagger-ui";
import Fastify from "fastify";
import { env } from "./config/env.js";
import { routes } from "./routes.js";
import { HTTP_STATUS, ResponseBuilder } from "./utils/response.js";
import rateLimit from '@fastify/rate-limit';

console.log('Starting server...');
console.log('Environment variables loaded:', {
  PAGARME_API_SECRET_KEY: env.PAGARME_API_SECRET_KEY ? '***' : 'NOT SET',
  PAGARME_ENVIRONMENT: env.PAGARME_ENVIRONMENT,
  PORT: env.PORT,
  NODE_ENV: env.NODE_ENV,
  CORS_ORIGIN: env.CORS_ORIGIN
});

const app = Fastify({
  logger: true
});

app.setErrorHandler((error, request, reply) => {
  request.log.error(error);

  const errorResponse = ResponseBuilder.error(
    'Internal Server Error',
    error.message || 'An unexpected error occurred'
  );

  reply.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).send(errorResponse);
});

app.setNotFoundHandler((request, reply) => {
  const errorResponse = ResponseBuilder.error('Route not found');
  reply.status(HTTP_STATUS.NOT_FOUND).send(errorResponse);
});

const start = async () => {
  try {
    console.log('Registering CORS...');
    await app.register(cors, {
      origin: env.CORS_ORIGIN === '*' ? true : env.CORS_ORIGIN.split(','),
      methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
      credentials: true,
    });
    console.log('Registering Rate Limit...');
    await app.register(rateLimit, {
      max: 20,
      timeWindow: '1 minute',
      allowList: ['127.0.0.1'],
      keyGenerator: (request) => request.ip,
      errorResponseBuilder: function (req, context) {
        return {
          statusCode: 429,
          error: 'Too Many Requests',
          message: `You have reached the maximum allowed requests (${context.max}) in ${context.after}. Please try again later.`,
        };
      }
    });

    console.log('Registering Swagger...');
    await app.register(swagger, {
      swagger: {
        info: {
          title: 'TiviAI Payment API',
          description: 'A payment processing API with Pagar.me integration',
          version: '1.0.0',
          contact: {
            name: 'TiviAI Team',
            email: 'support@tiviai.com'
          }
        },
        schemes: ['http', 'https'],
        consumes: ['application/json'],
        produces: ['application/json'],
        tags: [
          { name: 'Payments', description: 'Payment processing endpoints' }
        ]
      }
    });

    console.log('Registering Swagger UI...');

    await app.register(swaggerUi, {
      routePrefix: '/documentation',
      uiConfig: {
        docExpansion: 'list',
        deepLinking: true,
        displayRequestDuration: true,
        filter: true,
        showExtensions: true,
        showCommonExtensions: true,
      },
      staticCSP: true,
      transformStaticCSP: (header) => header,
    });

    console.log('Registering routes...');

    await app.register(routes);

    console.log('Setting up health check...');

    app.get('/health', async (request, reply) => {
      const healthResponse = ResponseBuilder.success({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        environment: env.NODE_ENV,
        version: '1.0.0'
      }, 'API is running');

      reply.send(healthResponse);
    });

    console.log('Starting server...');

    await app.listen({
      port: env.PORT,

    });

    app.log.info(`🚀 Server is running on port ${env.PORT}`);
    app.log.info(`📚 Swagger UI available at http://localhost:${env.PORT}/documentation`);
    app.log.info(`🏥 Health check available at http://localhost:${env.PORT}/health`);
    app.log.info(`🌍 Environment: ${env.NODE_ENV}`);
    app.log.info(`💳 Pagar.me integration: ${env.PAGARME_ENVIRONMENT}`);

  } catch (error: any) {
    console.error('❌ Server startup error:', error);
    app.log.error('Failed to start server:', error);
    process.exit(1);
  }
};


process.on('SIGTERM', async () => {
  app.log.info('SIGTERM received, shutting down gracefully');
  await app.close();
  process.exit(0);
});

process.on('SIGINT', async () => {
  app.log.info('SIGINT received, shutting down gracefully');
  await app.close();
  process.exit(0);
});

start();