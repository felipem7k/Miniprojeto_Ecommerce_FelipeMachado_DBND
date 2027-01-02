import { createClient, getClientById, listClients } from './clients';
import { closeDatabase, initDatabase } from './database';
import { addStock, getProductStock, listProductsWithStock } from './inventory';
import { cancelOrder, createOrder } from './orders';
import { findPaymentByOrderId, registerPayment } from './payment';
import { createProduct, getProductByName, listProducts } from './products';
import {
    reportOrdersAndSpentByClient,
    reportPendingPaymentOrders,
    reportProductsInStock,
    reportProductsOutOfStock,
    reportQuantitySoldByProduct,
} from './reports';
import { Client, Order, Product } from './types';

async function main(): Promise<void> {
    let notebook: Product | null = null;
    let mouse: Product | null = null;
    let maria: Client | undefined;
    let order: Order | null = null;

    try {
        await initDatabase();

        try {
            const client1 = await createClient('Maria Oliveira', 'maria.oliveira@example.com', '11122233344');
            const client2 = await createClient('João Santos', 'joao.santos@example.com', '55566677788');

            if (client1) {
                console.log('Cliente cadastrado:', client1);
            }

            if (client2) {
                console.log('Cliente cadastrado:', client2);
            }

            const product1 = await createProduct('Notebook Gamer', 4500, 'Notebook com placa de vídeo');
            const product2 = await createProduct('Mouse Sem Fio', 89.9, 'Mouse sem fio 2.4GHz');

            if (product1) {
                console.log('Produto cadastrado:', product1);
            }

            if (product2) {
                console.log('Produto cadastrado:', product2);
            }

            const clients = await listClients();
            maria = clients.find(c => c.email === 'maria.oliveira@example.com');

            console.log('Clientes:', clients);
            console.log('Produtos:', await listProducts());
        } catch (error) {
            console.error('Erro no cadastro de clientes e produtos:', error);
        }

        try {
            notebook = await getProductByName('Notebook Gamer');
            mouse = await getProductByName('Mouse Sem Fio');

            if (notebook && mouse) {
                await addStock(notebook.id, 5);
                await addStock(mouse.id, 20);

                console.log('Estoque:', await listProductsWithStock());
            }
        } catch (error) {
            console.error('Erro na entrada de estoque:', error);
        }

        try {
            if (maria && notebook && mouse) {
                console.log('Estoque do notebook antes:', await getProductStock(notebook.id));
                console.log('Estoque do mouse antes:', await getProductStock(mouse.id));

                order = await createOrder(maria.id, [
                    { productId: notebook.id, quantity: 1 },
                    { productId: mouse.id, quantity: 2 },
                ]);

                if (order) {
                    console.log('Pedido criado:', order);
                }

                console.log('Estoque do notebook depois:', await getProductStock(notebook.id));
                console.log('Estoque do mouse depois:', await getProductStock(mouse.id));
            }
        } catch (error) {
            console.error('Erro ao criar o pedido:', error);
        }

        try {
            if (maria && notebook) {
                const refusedOrder = await createOrder(maria.id, [
                    { productId: notebook.id, quantity: 9999 },
                ]);

                if (!refusedOrder) {
                    console.log('Pedido recusado por estoque insuficiente.');
                }
            }
        } catch (error) {
            console.error('Erro no pedido com estoque insuficiente:', error);
        }

        try {
            if (maria && mouse) {
                const orderToCancel = await createOrder(maria.id, [
                    { productId: mouse.id, quantity: 3 },
                ]);

                if (orderToCancel) {
                    console.log('Estoque do mouse antes de cancelar:', await getProductStock(mouse.id));

                    await cancelOrder(orderToCancel.id);

                    console.log('Pedido cancelado:', orderToCancel.id);
                    console.log('Estoque do mouse depois de cancelar:', await getProductStock(mouse.id));
                }
            }
        } catch (error) {
            console.error('Erro ao cancelar o pedido:', error);
        }

        try {
            if (order) {
                const total = Number(order.totalAmount);

                const payment = await registerPayment(order.id, 'pix', total);

                if (payment) {
                    console.log('Pagamento registrado:', payment);
                }

                const invalidPayment = await registerPayment(order.id, 'card', total);

                if (!invalidPayment) {
                    console.log('Pagamento duplicado recusado.');
                }
            }
        } catch (error) {
            console.error('Erro ao registrar o pagamento:', error);
        }

        try {
            const missingClient = await getClientById(999999);

            if (!missingClient) {
                console.log('Cliente inexistente tratado.');
            }

            const missingPayment = await findPaymentByOrderId(999999);

            if (!missingPayment) {
                console.log('Pagamento inexistente tratado.');
            }
        } catch (error) {
            console.error('Erro na consulta de registros inexistentes:', error);
        }

        try {
            await reportProductsInStock();
            await reportProductsOutOfStock();
            await reportOrdersAndSpentByClient();
            await reportQuantitySoldByProduct();
            await reportPendingPaymentOrders();
        } catch (error) {
            console.error('Erro ao gerar os relatórios:', error);
        }
    } catch (error) {
        console.error('Erro na execução da aplicação:', error);
    } finally {
        await closeDatabase();
        console.log('\nExecução finalizada!');
    }
}

main();
