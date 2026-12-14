import { pool } from './database';
import { InventoryItem } from './types';

export const getProductStock = async (productId: number): Promise<number | null> => {
    void pool;
    void productId;
    throw new Error('Not implemented: getProductStock');
};

export const addStock = async (productId: number, quantity: number): Promise<InventoryItem | null> => {
    void pool;
    void productId;
    void quantity;
    throw new Error('Not implemented: addStock');
};

export const removeStock = async (productId: number, quantity: number): Promise<InventoryItem | null> => {
    void pool;
    void productId;
    void quantity;
    throw new Error('Not implemented: removeStock');
};

export const listProductsWithStock = async (): Promise<Array<{ productId: number; productName: string; price: number; quantity: number }>> => {
    void pool;
    throw new Error('Not implemented: listProductsWithStock');
};
