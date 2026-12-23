import { pool } from './database';
import { Product } from './types';
import { isValidName } from './utils';

const hydrateProduct = (row: {id: number, name: string, description: string, price: number, created_at: Date}): Product => {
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
        return hydrateProduct(row);
    } catch (error: any) {
        if (error?.code === '23505') {
            console.log(`[ERRO]: Já existe um produto cadastrado com o nome "${name}".`);
            return null;
        }

        console.error('[ERRO]: Falha ao cadastrar produto:', error);
        return null;
    }
};

export const listProducts = async (): Promise<Product[]> => {
    return pool.query('SELECT * FROM products ORDER BY id ASC')
        .then(result => result.rows.map(row => hydrateProduct(row)))
        .catch(error => {
            console.error('[ERRO]: Falha ao listar clientes:', error);
            return [];
        });
};

export const getProductById = async (id: number): Promise<Product | null> => {
    const response = await pool.query('SELECT * FROM products WHERE id = $1', [id]);
    if (response.rows.length < 1) {
        return null;
    }

    return hydrateProduct(response.rows[0]);
};

export const getProductByName = async (name: string): Promise<Product | null> => {
    const response = await pool.query('SELECT * FROM products WHERE name = $1', [name.trim()]);
    if (response.rows.length < 1) {
        return null;
    }

    return hydrateProduct(response.rows[0]);
}

export const updateProduct = async (
    id: number,
    name: string,
    price: number,
    description: string | null = null
): Promise<Product | null> => {
    const existingProduct = await getProductById(id);
    if (!existingProduct) {
        console.log(`[ERRO]: Produto com ID "${id}" não encontrado.`);
        return null;
    }

    if (!isValidName(name)) {
        console.log(`[ERRO]: Nome "${name}" inválido (mínimo 3 caracteres).`);
        return null;
    }

    if (price <= 0) {
        console.log(`[ERRO]: Preço "${price}" inválido (deve ser maior que zero).`);
        return null;
    }

    const productWithSameName = await getProductByName(name);
    if (productWithSameName && productWithSameName.id != id) {
        console.log(`[ERRO]: Já existe um produto cadastrado com o mesmo nome "${name}".`);
        return null;
    }

    try {
        const result = await pool.query("UPDATE products SET name = $1, description = $2, price = $3 WHERE id = $4 RETURNING *", [name, description, price, id]);
        if (result.rows.length < 1) {
            console.log(`[ERRO]: Falha ao atualizar produto com ID "${id}".`);
            return null;
        }

        return hydrateProduct(result.rows[0]);
    } catch (error: any) {
        if (error?.code === '23505') {
            console.log(`[ERRO]: Já existe um produto cadastrado com o nome "${name}".`);
            return null;
        }

        console.error('[ERRO]: Falha ao atualizar cliente:', error);
        return null;
    }
};

export const deleteProduct = async (id: number): Promise<boolean> => {
    const existingClient = await getProductById(id);
    if (!existingClient) {
        console.log(`[ERRO]: Produto com ID "${id}" não encontrado.`);
        return false;
    }

    try {
        await pool.query('DELETE FROM products WHERE id = $1', [id]);
        return true;
    } catch (error) {
        console.error('[ERRO]: Falha ao deletar produto:', error);
        return false;
    }
};
