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
    const result = await pool.query(`
        SELECT c.id,
               c.name,
               COUNT(o.id) FILTER (WHERE o.status <> 'cancelled') AS total_orders,
               COALESCE(SUM(o.total_amount) FILTER (WHERE o.status = 'paid'), 0) AS total_spent
        FROM clients c
        LEFT JOIN orders o ON o.client_id = c.id
        GROUP BY c.id, c.name
        ORDER BY total_spent DESC, c.name
    `);

    console.log('\n=== Pedidos e total gasto por cliente ===');

    if (result.rows.length === 0) {
        console.log('Nenhum cliente cadastrado.');
        return;
    }

    console.table(result.rows.map(row => ({
        ID: row.id,
        Cliente: row.name,
        Pedidos: Number(row.total_orders),
        'Total gasto': Number(row.total_spent),
    })));
};

export const reportQuantitySoldByProduct = async (): Promise<void> => {
    const result = await pool.query(`
        SELECT p.id, p.name, SUM(oi.quantity) AS total_sold
        FROM order_items oi
        INNER JOIN orders o ON o.id = oi.order_id
        INNER JOIN products p ON p.id = oi.product_id
        WHERE o.status <> 'cancelled'
        GROUP BY p.id, p.name
        ORDER BY total_sold DESC, p.name
        LIMIT 10
    `);

    console.log('\n=== Quantidade vendida por produto (top 10) ===');

    if (result.rows.length === 0) {
        console.log('Nenhuma venda registrada.');
        return;
    }

    console.table(result.rows.map(row => ({
        ID: row.id,
        Produto: row.name,
        'Quantidade vendida': Number(row.total_sold),
    })));
};

export const reportPendingPaymentOrders = async (): Promise<void> => {
    const result = await pool.query(`
        SELECT o.id, c.name AS client_name, o.order_date, o.total_amount
        FROM orders o
        INNER JOIN clients c ON c.id = o.client_id
        LEFT JOIN payments pay ON pay.order_id = o.id
        WHERE pay.id IS NULL AND o.status = 'pending'
        ORDER BY o.order_date
    `);

    console.log('\n=== Pedidos pendentes de pagamento ===');

    if (result.rows.length === 0) {
        console.log('Nenhum pedido pendente de pagamento.');
        return;
    }

    console.table(result.rows.map(row => ({
        Pedido: row.id,
        Cliente: row.client_name,
        Data: row.order_date,
        Total: Number(row.total_amount),
    })));
};
