import { getClientById } from './clients';
import { pool } from './database';
import { getProductStock, removeStock } from './inventory';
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

    const insertOrder = await pool.query('INSERT INTO orders (client_id, status, total_amount, order_date) VALUES ($1, $2, $3, NOW()) RETURNING *', [clientId, 'pending', 0]);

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

        const insertOrderItems = await pool.query('INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES ($1, $2, $3, $4) RETURNING *', [insertOrder.rows[0].id, item.productId, item.quantity, product.price]);

        if (insertOrderItems.rowCount === 0) {
            console.error(`[ERRO]: Falha ao adicionar os itens do pedido de ID ${insertOrder.rows[0].id}.`);
            await conn.query('ROLLBACK');
            conn.release();
            return null;
        }

        await removeStock(item.productId, item.quantity);
        itemsDb.push(insertOrderItems.rows[0]);
    }

    await conn.query('COMMIT');
    conn.release();

    const order: Order = hydrateOrder(insertOrder.rows[0], itemsDb);

    return order;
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
