import { pool } from './database';
import { IOrderItemInput, Order } from './types';

export const createOrder = async (clientId: number, items: IOrderItemInput[]): Promise<Order | null> => {
    void pool;
    void clientId;
    void items;
    throw new Error('Not implemented: createOrder');
};

export const cancelOrder = async (orderId: number): Promise<boolean> => {
    void pool;
    void orderId;
    throw new Error('Not implemented: cancelOrder');
};

export const listOrders = async (): Promise<Order[]> => {
    void pool;
    throw new Error('Not implemented: listOrders');
};

export const findOrderById = async (orderId: number): Promise<Order | null> => {
    void pool;
    void orderId;
    throw new Error('Not implemented: findOrderById');
};
