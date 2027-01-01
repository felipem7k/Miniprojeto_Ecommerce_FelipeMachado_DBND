import { getClientById } from './clients';
import { pool } from './database';
import { addStock, getProductStock, removeStock } from './inventory';
import { getProductById } from './products';
import { Order, OrderItem, OrderItemInput } from './types';

const hydrateOrderItem = (row: { id: number; order_id: number; product_id: number; quantity: number; unit_price: number }): OrderItem => {
    if (!row) {
        throw new Error('Cannot hydrate order item: row is null or undefined');
    }

    return {
        id: row.id,
        orderId: row.order_id,
        productId: row.product_id,
        quantity: row.quantity,
        unitPrice: row.unit_price,
    };
};

const hydrateOrder = (row: { id: number; client_id: number; status: string; total_amount: number; order_date: Date }, items:Array<{ id: number; order_id: number; product_id: number; quantity: number; unit_price: number }>): Order => {
    if (!row) {
        throw new Error('Cannot hydrate order: row is null or undefined');
    }

    return {
        id: row.id,
        clientId: row.client_id,
        status: row.status as 'pending' | 'paid' | 'cancelled',
        totalAmount: row.total_amount,
        orderDate: row.order_date,
        items: items.map(item => hydrateOrderItem(item)),
    };
};

export const listOrders = async (): Promise<Order[]> => {
    const result = await pool.query(`
        SELECT o.*,
               oi.id AS item_id,
               oi.order_id AS item_order_id,
               oi.product_id AS item_product_id,
               oi.quantity AS item_quantity,
               oi.unit_price AS item_unit_price
        FROM orders o
        LEFT JOIN order_items oi ON oi.order_id = o.id
    `);

    const ordersMap: { [key: number]: Order } = {};

    for (const row of result.rows) {
        if (!ordersMap[row.id]) {
            ordersMap[row.id] = hydrateOrder(row, []);
        }

        if (row.item_id !== null) {
            const orderItem = hydrateOrderItem({
                id: row.item_id,
                order_id: row.item_order_id,
                product_id: row.item_product_id,
                quantity: row.item_quantity,
                unit_price: row.item_unit_price,
            });
            ordersMap[row.id].items.push(orderItem);
        }
    }

    return Object.values(ordersMap);
};

export const createOrder = async (clientId: number, items: OrderItemInput[]): Promise<Order | null> => {
    if (!clientId || !items || items.length === 0) {
        console.error('[ERRO]: ID do cliente ou itens do pedido inválidos.');
        return null;
    }

    if (!await getClientById(clientId)) {
        console.error(`[ERRO]: Cliente de ID ${clientId} não encontrado.`);
        return null;
    }
    
    const conn = await pool.connect();

    await conn.query('BEGIN');

    const insertOrder = await conn.query('INSERT INTO orders (client_id, status, total_amount, order_date) VALUES ($1, $2, $3, NOW()) RETURNING *', [clientId, 'pending', 0]);

    if (insertOrder.rows.length === 0) {
        console.error(`[ERRO]: Falha ao criar o pedido para o cliente de ID ${clientId}.`);
        return null;
    }

    const itemsDb = [];
    for (const item of items) {
        const productStock = await getProductStock(item.productId);
        
        const product = await getProductById(item.productId);
        if (!product) {
            console.error(`[ERRO]: Produto de ID ${item.productId} não encontrado.`);
            await conn.query('ROLLBACK');
            conn.release();
            return null;
        }

        if (productStock === null || productStock < item.quantity) {
            console.error(`[ERRO]: Estoque insuficiente para o produto de ID ${item.productId}.`);
            await conn.query('ROLLBACK');
            conn.release();
            return null;
        }

        const insertOrderItems = await conn.query('INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES ($1, $2, $3, $4) RETURNING *', [insertOrder.rows[0].id, item.productId, item.quantity, product.price]);

        if (insertOrderItems.rowCount === 0) {
            console.error(`[ERRO]: Falha ao adicionar os itens do pedido de ID ${insertOrder.rows[0].id}.`);
            await conn.query('ROLLBACK');
            conn.release();
            return null;
        }

        await removeStock(item.productId, item.quantity);
        itemsDb.push(insertOrderItems.rows[0]);
    }

    const totalAmount = itemsDb.reduce((sum, item) => sum + Number(item.unit_price) * item.quantity, 0);
    const updatedOrder = await conn.query('UPDATE orders SET total_amount = $1 WHERE id = $2 RETURNING *', [totalAmount, insertOrder.rows[0].id]);
    insertOrder.rows[0] = updatedOrder.rows[0];

    await conn.query('COMMIT');
    conn.release();

    const order: Order = hydrateOrder(insertOrder.rows[0], itemsDb);

    return order;
};

export const cancelOrder = async (orderId: number): Promise<boolean> => {
    const conn = await pool.connect();
    await conn.query('BEGIN');

    const order = await getOrderById(orderId);
    if (!order) {
        console.error(`[ERRO]: Pedido de ID ${orderId} não encontrado.`);
        await conn.query('ROLLBACK');
        conn.release();
        return false;
    }

    if (order.status === 'cancelled') {
        console.error(`[ERRO]: Pedido de ID ${orderId} já está cancelado.`);
        await conn.query('ROLLBACK');
        conn.release();
        return false;
    }

    const updateOrder = await pool.query('UPDATE orders SET status = $1 WHERE id = $2', ['cancelled', orderId]);

    if (updateOrder.rowCount === 0) {
        console.error(`[ERRO]: Falha ao cancelar o pedido de ID ${orderId}.`);
        await conn.query('ROLLBACK');
        conn.release();
        return false;
    }

    for (const item of order.items) {
        const product = await getProductById(item.productId);
        if (product) {
            await addStock(item.productId, item.quantity);
        }
    }

    await conn.query('COMMIT');
    conn.release();

    return true;
};

export const getOrderById = async (orderId: number): Promise<Order | null> => {
    const result = await pool.query(`
        SELECT o.*,
               oi.id AS item_id,
               oi.order_id AS item_order_id,
               oi.product_id AS item_product_id,
               oi.quantity AS item_quantity,
               oi.unit_price AS item_unit_price
        FROM orders o
        LEFT JOIN order_items oi ON oi.order_id = o.id
        WHERE o.id = $1`,
        [orderId]
    );

    if (result.rows.length === 0) {
        console.error(`[ERRO]: Pedido de ID ${orderId} não encontrado.`);
        return null;
    }

    const orderRow = result.rows[0];
    const itemsRows = result.rows
        .filter(row => row.item_id !== null)
        .map(row => ({
            id: row.item_id,
            order_id: row.item_order_id,
            product_id: row.item_product_id,
            quantity: row.item_quantity,
            unit_price: row.item_unit_price,
        }));

    const order: Order = hydrateOrder(orderRow, itemsRows);

    return order;
};
