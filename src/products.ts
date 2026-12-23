import { pool } from './database';
import { Product } from './types';
import { isValidName } from './utils';

const hydratePorduct = (row: {id: number, name: string, description: string, price: number, created_at: Date}): Product => {
    if (!row) {
        throw new Error('Cannot hydrate product: row is null or undefined');
    }

    return {
        id: row.id,
        name: row.name,
        description: row.description,
        price: row.price,
        createdAt: row.created_at
    }
}

export const createProduct = async (
    name: string,
    price: number,
    description: string | null = null
): Promise<Product | null> => {
    if (!isValidName(name)) {
        console.log(`[ERRO]: Nome "${name}" inválido (mínimo 3 caracteres).`);
        return null;
    }

    if (price <= 0) {
        console.log(`[ERRO]: Preço "${price}" inválido (deve ser maior que zero).`);
        return null;
    }

    if (await getProductByName(name)) {
        console.log(`[ERRO]: Já existe um produto cadastrado com o mesmo nome "${name}".`);
        return null;
    }

    try {
        const response = await pool.query("INSERT INTO products (name, description, price) VALUES ($1, $2, $3) RETURNING *", [name, description, price]);

        const row = response.rows[0];
        return hydratePorduct(row);
    } catch (error: any) {
        console.error('[ERRO]: Falha ao cadastrar produto:', error);
        return null;
    }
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

export const getProductByName = async (name: string): Promise<Product | null> => {
    const response = await pool.query('SELECT * FROM products WHERE name = $1', [name.trim()]);
    if (response.rows.length < 1) {
        return null;
    }

    return hydratePorduct(response.rows[0]);
}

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
