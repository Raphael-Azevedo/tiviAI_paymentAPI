import { ResponseBuilder } from '../utils/response.js';
import { PagarMeService } from './PagarMeService.js';

export interface ProcessPaymentRequest {
  customer: {
    name: string;
    email: string;
    type: 'individual' | 'company';
    document: string;
    address: {
      street: string;
      number: string;
      complement?: string;
      city: string;
      state: string;
      zipCode: string;
      country?: string;
    };
    phones: {
      countryCode?: string;
      areaCode: string;
      number: string;
    }[];
  };
  items: {
    code: string;
    name: string;
    quantity: number;
    price: number;  
  }[];
  payments: {
    amount: number;
    method: 'credit_card' | 'pix';
    installments?: number;              
    statementDescriptor?: string;       
    expiresIn?: number;                  
    creditCard?: {
      number: string;
      holderName: string;
      holderDocument?: string;
      expMonth: number;
      expYear: number;
      cvv: string;
      billingAddress?: {
        street: string;
        number: string;
        city: string;
        state: string;
        zipCode: string;
        country?: string;
      };
    };
    pix?: {
      additionalInformation?: { name: string; value: string }[];
    };
  }[];
}

export class PaymentService {
  private pagarMeService: PagarMeService;

  constructor() {
    this.pagarMeService = new PagarMeService();
  }

  async processPayment(paymentData: ProcessPaymentRequest) {
    try {
      
      const orderCode = this.generateOrderCode();

      const pagarMeOrder = {
        customer: this.pagarMeService.formatCustomerForPagarMe(paymentData.customer),
        code: orderCode,
        closed: true,
        items: this.pagarMeService.formatItemsForPagarMe(paymentData.items),
        payments: paymentData.payments.map(payment =>
          this.pagarMeService.formatPaymentForPagarMe(payment)
        ),
      };

      const result = await this.pagarMeService.createOrder(pagarMeOrder);

      if (!result.success) {
        return result;
      }

      const order = result.data;
      return ResponseBuilder.success({
        order: {
          id: order.id,
          code: orderCode,
          status: order.status,
          total: this.calculateTotal(paymentData.items),
          customer: {
            name: paymentData.customer.name,
            email: paymentData.customer.email,
          },
          items: paymentData.items,
          payments: paymentData.payments,
          createdAt: new Date().toISOString(),
        },
        payment: {
          orderId: order.id,
          status: order.status,
          amount: this.calculateTotal(paymentData.items),
        },
      }, 'Payment processed successfully');

    } catch (error: any) {
      console.error('Payment processing error:', error);
      return ResponseBuilder.error(
        'Payment processing failed',
        error.message || 'An unexpected error occurred'
      );
    }
  }
  private generateOrderCode(): string {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `ORD-${timestamp}-${random}`;
  }

  private calculateTotal(items: { price: number; quantity: number }[]): number {
    return items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  }
}