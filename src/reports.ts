import { pool } from './database';

export const reportProductsInStock = async (): Promise<void> => {
    const result = await pool.query(`
        SELECT p.id, p.name, p.price, i.quantity
        FROM products p
        INNER JOIN inventory i ON i.product_id = p.id
        WHERE i.quantity > 0
        ORDER BY p.name
    `);

    console.log('\n=== Produtos em estoque ===');

    if (result.rows.length === 0) {
        console.log('Nenhum produto em estoque.');
        return;
    }

    console.table(result.rows.map(row => ({
        ID: row.id,
        Produto: row.name,
        'Preço': Number(row.price),
        Quantidade: row.quantity,
    })));
};

export const reportProductsOutOfStock = async (): Promise<void> => {
    const result = await pool.query(`
        SELECT p.id, p.name, p.price
        FROM products p
        LEFT JOIN inventory i ON i.product_id = p.id
        WHERE i.quantity IS NULL OR i.quantity = 0
        ORDER BY p.name
    `);

    console.log('\n=== Produtos sem estoque ===');

    if (result.rows.length === 0) {
        console.log('Nenhum produto sem estoque.');
        return;
    }

    console.table(result.rows.map(row => ({
        ID: row.id,
        Produto: row.name,
        'Preço': Number(row.price),
    })));
};

export const reportOrdersAndSpentByClient = async (): Promise<void> => {
    void pool;
    throw new Error('Not implemented: reportOrdersAndSpentByClient');
};

export const reportQuantitySoldByProduct = async (): Promise<void> => {
    void pool;
    throw new Error('Not implemented: reportQuantitySoldByProduct');
};

export const reportPendingPaymentOrders = async (): Promise<void> => {
    void pool;
    throw new Error('Not implemented: reportPendingPaymentOrders');
};
