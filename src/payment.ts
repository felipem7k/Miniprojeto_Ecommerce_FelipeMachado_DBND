import { pool } from './database';
import { Payment, PaymentMethod } from './types';

const VALID_PAYMENT_METHODS: PaymentMethod[] = ['card', 'boleto', 'pix'];

const hydratePayment = (row: { id: number; order_id: number; payment_method: string; amount: string | number; payment_date: Date }): Payment => {
    if (!row) {
        throw new Error('Cannot hydrate payment: row is null or undefined');
    }

    return {
        id: row.id,
        orderId: row.order_id,
        paymentMethod: row.payment_method as PaymentMethod,
        amount: Number(row.amount),
        paymentDate: row.payment_date,
    };
};

export const registerPayment = async (
    orderId: number,
    paymentMethod: PaymentMethod,
    amount: number
): Promise<Payment | null> => {
    if (!orderId || !Number.isFinite(amount) || amount <= 0) {
        console.error('[ERRO]: ID do pedido ou valor do pagamento inválidos.');
        return null;
    }

    if (!VALID_PAYMENT_METHODS.includes(paymentMethod)) {
        console.error(`[ERRO]: Método de pagamento "${paymentMethod}" inválido (use card, boleto ou pix).`);
        return null;
    }

    const conn = await pool.connect();

    try {
        await conn.query('BEGIN');

        // Trava a linha do pedido para evitar pagamentos concorrentes
        const orderResult = await conn.query('SELECT id, status, total_amount FROM orders WHERE id = $1 FOR UPDATE', [orderId]);

        if (orderResult.rows.length === 0) {
            console.error(`[ERRO]: Pedido de ID ${orderId} não encontrado.`);
            await conn.query('ROLLBACK');
            return null;
        }

        const order = orderResult.rows[0];

        if (order.status === 'cancelled') {
            console.error(`[ERRO]: Pedido de ID ${orderId} está cancelado e não pode ser pago.`);
            await conn.query('ROLLBACK');
            return null;
        }

        const existingPayment = await conn.query('SELECT id FROM payments WHERE order_id = $1', [orderId]);

        if (existingPayment.rows.length > 0 || order.status === 'paid') {
            console.error(`[ERRO]: Pedido de ID ${orderId} já possui pagamento registrado.`);
            await conn.query('ROLLBACK');
            return null;
        }

        // Compara em centavos para evitar problemas de ponto flutuante
        if (Math.round(amount * 100) !== Math.round(Number(order.total_amount) * 100)) {
            console.error(`[ERRO]: Valor do pagamento (${amount}) diferente do total do pedido (${order.total_amount}).`);
            await conn.query('ROLLBACK');
            return null;
        }

        const insertPayment = await conn.query(
            'INSERT INTO payments (order_id, payment_method, amount, payment_date) VALUES ($1, $2, $3, NOW()) RETURNING *',
            [orderId, paymentMethod, amount]
        );

        if (insertPayment.rows.length === 0) {
            console.error(`[ERRO]: Falha ao registrar o pagamento do pedido ${orderId}.`);
            await conn.query('ROLLBACK');
            return null;
        }

        const updateOrder = await conn.query('UPDATE orders SET status = $1 WHERE id = $2', ['paid', orderId]);

        if (updateOrder.rowCount === 0) {
            console.error(`[ERRO]: Falha ao atualizar o status do pedido ${orderId}.`);
            await conn.query('ROLLBACK');
            return null;
        }

        await conn.query('COMMIT');

        return hydratePayment(insertPayment.rows[0]);
    } catch (error) {
        await conn.query('ROLLBACK');
        throw error;
    } finally {
        conn.release();
    }
};

export const findPaymentByOrderId = async (orderId: number): Promise<Payment | null> => {
    const result = await pool.query('SELECT * FROM payments WHERE order_id = $1', [orderId]);

    if (result.rows.length === 0) {
        return null;
    }

    return hydratePayment(result.rows[0]);
};
