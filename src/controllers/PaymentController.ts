import type { FastifyReply, FastifyRequest } from "fastify";
import type { ProcessPaymentRequest } from "../services/PaymentService.js";
import { PaymentService } from "../services/PaymentService.js";
import { HTTP_STATUS, ResponseBuilder } from "../utils/response.js";

export class PaymentController {
  private paymentService: PaymentService;

  constructor() {
    this.paymentService = new PaymentService();
  }

  async processPayment(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    try {
      const paymentData = request.body as ProcessPaymentRequest;
      const result = await this.paymentService.processPayment(paymentData);
      
      if (result.success) {
        reply.status(HTTP_STATUS.CREATED).send(result);
      } else {
        reply.status(HTTP_STATUS.BAD_REQUEST).send(result);
      }
    } catch (error: any) {
      console.error('Payment controller error:', error);
      const errorResponse = ResponseBuilder.error(
        'Internal server error',
        error.message || 'An unexpected error occurred'
      );
      reply.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).send(errorResponse);
    }
  }
}