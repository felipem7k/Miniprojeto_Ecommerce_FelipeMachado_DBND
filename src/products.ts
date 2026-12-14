import { pool } from './database';
import { Product } from './types';

export const createProduct = async (
    name: string,
    price: number,
    description: string | null = null
): Promise<Product | null> => {
    void pool;
    void name;
    void price;
    void description;
    throw new Error('Not implemented: createProduct');
};

export const listProducts = async (): Promise<Product[]> => {
    void pool;
    throw new Error('Not implemented: listProducts');
};

export const findProductById = async (id: number): Promise<Product | null> => {
    void pool;
    void id;
    throw new Error('Not implemented: findProductById');
};

export const updateProduct = async (
    id: number,
    name: string,
    price: number,
    description: string | null = null
): Promise<Product | null> => {
    void pool;
    void id;
    void name;
    void price;
    void description;
    throw new Error('Not implemented: updateProduct');
};

export const deleteProduct = async (id: number): Promise<boolean> => {
    void pool;
    void id;
    throw new Error('Not implemented: deleteProduct');
};
