import { pool } from './database';
import { getProductById } from './products';
import { InventoryItem } from './types';

const hydrateInventoryItem = (row: { id: number; product_id: number; quantity: number; updated_at: Date }): InventoryItem => {
    if (!row) {
        throw new Error('Cannot hydrate inventory item: row is null or undefined');
    }

    return {
        id: row.id,
        productId: row.product_id,
        quantity: row.quantity,
        updatedAt: row.updated_at,
    };
};

export const getProductStock = async (productId: number): Promise<number | null> => {
    if (productId <= 0) {
        console.error('[ERRO]: Produto precisa ter um ID válido.');
        return null;
    }

    const result = await pool.query('SELECT quantity FROM inventory WHERE product_id = $1', [productId]);

    if (result.rows.length === 0) {
        console.error(`[ERRO]: Produto de ID ${productId} não encontrado no estoque.`);
        return null;
    }

    return result.rows[0].quantity;
};

export const addStock = async (productId: number, quantity: number): Promise<boolean> => {
    if (productId <= 0 || quantity <= 0) {
        console.error('[ERRO]: Produto precisa ter um ID válido e a quantidade deve ser maior que zero.');
        return false;
    }

    if (!await getProductById(productId)) {
        console.error(`[ERRO]: Produto de ID ${productId} não encontrado.`);
        return false;
    }

    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        
        const selectResult = await client.query('SELECT * FROM inventory WHERE product_id = $1', [productId]);

        if (selectResult.rows.length <= 0) {
            const insertResult = await client.query('INSERT INTO inventory (product_id, quantity) VALUES ($1, $2)', [productId, quantity]);
            if (insertResult.rowCount === 0) {
                console.error(`[ERRO]: Falha ao adicionar o estoque do produto de ID ${productId}.`);
                await client.query('ROLLBACK');
                return false;
            }

            await client.query('COMMIT');

            return true;
        }

        const updateResult = await client.query('UPDATE inventory SET quantity = quantity + $1 WHERE product_id = $2', [quantity, productId]);

        if (updateResult.rowCount === 0) {
            console.error(`[ERRO]: Falha ao atualizar o estoque do produto de ID ${productId}.`);
            await client.query('ROLLBACK');
            return false;
        }

        await client.query('COMMIT');
        return true;
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
};

export const removeStock = async (productId: number, quantity: number): Promise<boolean | null> => {
    if (productId <= 0 || quantity <= 0) {
        console.error('[ERRO]: Produto precisa ter um ID válido e a quantidade deve ser maior que zero.');
        return false;
    }

    if (!await getProductById(productId)) {
        console.error(`[ERRO]: Produto de ID ${productId} não encontrado.`);
        return false;
    }

    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        
        const selectResult = await client.query('SELECT * FROM inventory WHERE product_id = $1', [productId]);

        if (selectResult.rows.length <= 0) {
            console.error(`[ERRO]: Produto de ID ${productId} não encontrado no estoque.`);
            await client.query('ROLLBACK');
            return false;
        }

        const updateResult = await client.query('UPDATE inventory SET quantity = quantity - $1 WHERE product_id = $2', [quantity, productId]);

        if (updateResult.rowCount === 0) {
            console.error(`[ERRO]: Falha ao atualizar o estoque do produto de ID ${productId}.`);
            await client.query('ROLLBACK');
            return false;
        }

        await client.query('COMMIT');
        return true;
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
};

export const listProductsWithStock = async (): Promise<Array<{ productId: number; productName: string; price: number; quantity: number }>> => {
    const result = await pool.query(`
        SELECT p.id AS product_id, p.name AS product_name, p.price, i.quantity
        FROM products p
        LEFT JOIN inventory i ON p.id = i.product_id
    `);

    return result.rows.map(row => ({
        productId: row.product_id,
        productName: row.product_name,
        price: row.price,
        quantity: row.quantity || 0,
    }));
};
