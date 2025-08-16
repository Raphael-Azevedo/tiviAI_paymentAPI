
import type { FastifyInstance } from 'fastify';
import { PaymentController } from './controllers/PaymentController.js';

export async function routes(app: FastifyInstance) {
  const paymentController = new PaymentController();
  app.post('/payments', {
    schema: {
      description: 'Process a new payment',
      tags: ['Payments'],
      body: {
        type: 'object',
        properties: {
          customer: {
            type: 'object',
            properties: {
              name: { type: 'string' },
              email: { type: 'string', format: 'email' },
              type: { type: 'string', enum: ['individual', 'company'] },
              document: { type: 'string' },
              address: {
                type: 'object',
                properties: {
                  street: { type: 'string' },
                  number: { type: 'string' },
                  complement: { type: 'string' },
                  city: { type: 'string' },
                  state: { type: 'string' },
                  zipCode: { type: 'string' },
                  country: { type: 'string' }
                },
                required: ['street', 'number', 'city', 'state', 'zipCode']
              },
              phones: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    countryCode: { type: 'string' },
                    areaCode: { type: 'string' },
                    number: { type: 'string' }
                  },
                  required: ['areaCode', 'number']
                },
                minItems: 1
              }
            },
            required: ['name', 'email', 'type', 'document', 'address', 'phones']
          },
          items: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                code: { type: 'string' },
                name: { type: 'string' },
                quantity: { type: 'number', minimum: 1 },
                price: { type: 'number', minimum: 0 }
              },
              required: ['code', 'name', 'quantity', 'price']
            },
            minItems: 1
          },
          payments: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                amount: { type: 'number', minimum: 0 },
                method: { type: 'string', enum: ['credit_card', 'pix'] },
                installments: { type: 'number', minimum: 1 },
                statementDescriptor: { type: 'string' },
                expiresIn: { type: 'number' },
                creditCard: {
                  type: 'object',
                  properties: {
                    number: { type: 'string' },
                    holderName: { type: 'string' },
                    holderDocument: { type: 'string' },
                    expMonth: { type: 'number', minimum: 1, maximum: 12 },
                    expYear: { type: 'number', minimum: 0 },
                    cvv: { type: 'string' },
                    billingAddress: {
                      type: 'object',
                      properties: {
                        street: { type: 'string' },
                        number: { type: 'string' },
                        city: { type: 'string' },
                        state: { type: 'string' },
                        zipCode: { type: 'string' },
                        country: { type: 'string' }
                      }
                    }
                  },
                  required: ['number', 'holderName', 'expMonth', 'expYear', 'cvv']
                },
                pix: {
                  type: 'object',
                  properties: {
                    additionalInformation: {
                      type: 'array',
                      items: {
                        type: 'object',
                        properties: {
                          name: { type: 'string' },
                          value: { type: 'string' }
                        },
                        required: ['name', 'value']
                      }
                    }
                  }
                }
              },
              required: ['amount', 'method']
            },
            minItems: 1
          }
        },
        required: ['customer', 'items', 'payments']
      },
      response: {
        201: {
          description: 'Payment processed successfully',
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            data: { type: 'object' },
            message: { type: 'string' },
            timestamp: { type: 'string' }
          }
        },
        400: {
          description: 'Bad request',
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            message: { type: 'string' },
            error: { type: 'string' },
            timestamp: { type: 'string' }
          }
        }
      }
    }
  }, paymentController.processPayment.bind(paymentController));
}