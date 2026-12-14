import { pool } from './database';
import { Payment, PaymentMethod } from './types';

export const registerPayment = async (
    orderId: number,
    paymentMethod: PaymentMethod,
    amount: number
): Promise<Payment | null> => {
    void pool;
    void orderId;
    void paymentMethod;
    void amount;
    throw new Error('Not implemented: registerPayment');
};

export const findPaymentByOrderId = async (orderId: number): Promise<Payment | null> => {
    void pool;
    void orderId;
    throw new Error('Not implemented: findPaymentByOrderId');
};
