import axios from 'axios';
import { env } from '../config/env.js';
import { ResponseBuilder } from '../utils/response.js';

export interface PagarMePhone {
  country_code: string;
  area_code: string;
  number: string;
}

export interface PagarMePhones {
  home_phone?: PagarMePhone;
  mobile_phone?: PagarMePhone;
  work_phone?: PagarMePhone;
}

export interface PagarMeAddress {
  line_1: string;
  line_2?: string;
  zip_code: string;
  city: string;
  state: string;
  country: string;
}

export interface PagarMeCustomer {
  name: string;
  email: string;
  type: 'individual' | 'company';
  document: string;
  address: PagarMeAddress;
  phones: PagarMePhones;
}

export interface PagarMeItem {
  amount: number;
  description: string;
  quantity: number;
  code: string;
}

export interface PagarMePaymentPixAdditionalInformation {
  name: string;
  value: string;
}

export interface PagarMePaymentPix {
  expires_in?: number | string;
  additional_information?: PagarMePaymentPixAdditionalInformation[];
}

export interface PagarMePaymentCreditCard {
  card: {
    number: string;
    holder_name: string;
    holder_document?: string;
    exp_month: number;
    exp_year: number;
    cvv: string;
    billing_address?: PagarMeAddress;
  };
  operation_type?: 'auth_only' | 'auth_and_capture';
}

export interface PagarMePayment {
  payment_method: 'credit_card' | 'pix';
  amount: number;
  installments?: number;
  statement_descriptor?: string;
  credit_card?: PagarMePaymentCreditCard;
  pix?: PagarMePaymentPix;
}

export interface PagarMeOrder {
  closed: boolean;
  customer: PagarMeCustomer;
  code: string;
  customer_id?: string;
  items: PagarMeItem[];
  payments: PagarMePayment[];
}

export class PagarMeService {

  async createOrder(orderData: PagarMeOrder) {
    try {
      console.dir(orderData, { depth: null });
      const token = Buffer.from(`${env.PAGARME_API_SECRET_KEY}:''`).toString("base64");

      const { data } = await axios.post("https://api.pagar.me/core/v5/orders", orderData, {
        headers: {
          'Authorization': `Basic ` + token,
          'Content-Type': 'application/json',
        },
      })

      return ResponseBuilder.success('Order created successfully');
    } catch (error: any) {
      console.error('Pagar.me API Error:', error);

      if (error.response?.data) {
        const errorData = error.response.data;
        return ResponseBuilder.error(
          'Order creation failed',
          errorData.errors?.[0]?.message || errorData.message || 'Unknown error'
        );
      }

      return ResponseBuilder.error(
        'Order creation failed',
        error.message || 'Unknown error occurred'
      );
    }
  }

  formatCustomerForPagarMe(customer: any): PagarMeCustomer {
    const firstPhone = customer.phones[0];

    return {
      name: customer.name,
      email: customer.email,
      type: customer.type,
      document: customer.document,
      address: {
        country: customer.address.country || 'BR',
        state: customer.address.state,
        city: customer.address.city,
        zip_code: customer.address.zipCode,
        line_1: `${customer.address.number}, ${customer.address.street}`,
        line_2: customer.address.complement,
      },
      phones: {
        mobile_phone: {
          country_code: firstPhone?.countryCode || '55',
          area_code: firstPhone.areaCode,
          number: firstPhone.number,
        },
      },
    };
  }

  formatItemsForPagarMe(items: any[]): PagarMeItem[] {
    return items.map(item => ({
      amount: Math.round(item.price),
      description: item.name,
      quantity: item.quantity,
      code: item.code || item.id,
    }));
  }

  formatPaymentForPagarMe(payment: any): PagarMePayment {
    const formattedPayment: PagarMePayment = {
      payment_method: payment.method,
      amount: Math.round(payment.amount),
      installments: payment.installments || 1,
      statement_descriptor: payment.statementDescriptor,
    };

    if (payment.method === 'credit_card' && payment.creditCard) {
      formattedPayment.credit_card = {
        card: {
          number: payment.creditCard.number,
          holder_name: payment.creditCard.holderName,
          holder_document: payment.creditCard.holderDocument,
          exp_month: payment.creditCard.expMonth,
          exp_year: payment.creditCard.expYear,
          cvv: payment.creditCard.cvv,
          billing_address: {
            line_1: `${payment.creditCard.billingAddress.number}, ${payment.creditCard.billingAddress.street}`,
            zip_code: payment.creditCard.billingAddress.zipCode,
            city: payment.creditCard.billingAddress.city,
            state: payment.creditCard.billingAddress.state,
            country: payment.creditCard.billingAddress.country || 'BR',
          },
        },
        operation_type: 'auth_and_capture',
      };
    }

    if (payment.method === 'pix') {
      formattedPayment.pix = {
        expires_in: payment.expires_in || 1500,
      };
    }

    return formattedPayment;
  }
} 