import { createClient, deleteClient, listClients, updateClient } from './clients';
import { closeDatabase, initDatabase } from './database';
import { addStock, getProductStock, listProductsWithStock, removeStock } from './inventory';
import { cancelOrder, createOrder, listOrders } from './orders';
import { findPaymentByOrderId, registerPayment } from './payment';
import { createProduct, deleteProduct, listProducts, updateProduct } from './products';
import { reportOrdersAndSpentByClient, reportPendingPaymentOrders, reportProductsInStock, reportProductsOutOfStock, reportQuantitySoldByProduct } from './reports';

const demoRegisterClientsAndProducts = async (): Promise<void> => {
    console.log('\n########## 1. Cadastro de clientes e produtos ##########');

    try {
        const client1 = await createClient('Maria Oliveira', 'maria.oliveira@example.com', '11122233344');
        const client2 = await createClient('João Santos', 'joao.santos@example.com', '55566677788');

        if (client1) console.log('Cliente cadastrado:', client1);
        if (client2) console.log('Cliente cadastrado:', client2);

        const product1 = await createProduct('Notebook Gamer', 4500, 'Notebook com placa de vídeo dedicada');
        const product2 = await createProduct('Mouse Sem Fio', 89.9, 'Mouse ergonômico 2.4GHz');

        if (product1) console.log('Produto cadastrado:', product1);
        if (product2) console.log('Produto cadastrado:', product2);

        console.log('Clientes cadastrados:', await listClients());
        console.log('Produtos cadastrados:', await listProducts());
    } catch (error) {
        console.error('[ERRO]: Falha no cadastro de clientes e produtos:', error);
    }
};

async function main(): Promise<void> {
    try {
        await initDatabase();

        await demoRegisterClientsAndProducts();

        // const clients = await listClients();
        // console.log('Clientes cadastrados:', clients);

        // const client1 = await createClient('Pedro Silva', 'pedro.silva@example.com', '12345678902');

        // if (client1) {
        //     console.log('Cliente 1 criado com sucesso:', client1);
        // }

        // const updatedClient = await updateClient(2, 'Pedro Silva Atualizado', 'pedro.silva.atualizado@example.com', '12345678903');

        // if (updatedClient) {
        //     console.log('Cliente atualizado com sucesso:', updatedClient);
        // }

        // const deletedClient = await deleteClient(1);

        // if (deletedClient) {
        //     console.log('Cliente deletado com sucesso.');
        // }

        // console.log('Conexão com o PostgreSQL estabelecida com sucesso!');

        // const products = await listProducts();
        // console.log('Produtos cadastrados:', products);

        // const product1 = await createProduct("Celular2", 2000, "Possui o Whatsapp 2");

        // if (product1) {
        //     console.log("Produto 1 criado com sucesso: ", product1);

        //     const updatedProduct = await updateProduct(product1.id, "Celular da Barbie", 3000,  "Ligar pro Ken");
        //     if (updatedProduct) {
        //         console.log("Produto 1 atualizado com sucesso ");
        //     }
    
        //     const deletedProduct = await deleteProduct(product1.id);
        //     if (deletedProduct) {
        //         console.log("Produto 1 excluído!");
        //     }
        // }

        // const stockAdded = await addStock(1, 10);
        // if (stockAdded) {
        //     console.log('Estoque adicionado com sucesso.');
        // }

        // const stockRemoved = await removeStock(1, 5);
        // if (stockRemoved) {
        //     console.log('Estoque removido com sucesso.');
        // }

        // console.log('Estoque do produto 1: ', (await getProductStock(1) || 0));

        // console.log('Produtos com estoque: ', await listProductsWithStock());

        // await createOrder(2, [
        //     { productId: 1, quantity: 2 },
        // ]);

        // console.log(await cancelOrder(4));
        // console.log('Pedido cancelado com sucesso!');

        const orders = await listOrders();
        const pendingOrder = orders.find(o => o.status === 'pending');
        const cancelledOrder = orders.find(o => o.status === 'cancelled');

        console.log('Pagamento de pedido inexistente (esperado: null):', await registerPayment(999999, 'pix', 100));

        if (cancelledOrder) {
            console.log('Pagamento de pedido cancelado (esperado: null):', await registerPayment(cancelledOrder.id, 'pix', cancelledOrder.totalAmount));
        }

        if (pendingOrder) {
            const total = Number(pendingOrder.totalAmount);

            console.log('Pagamento com valor incorreto (esperado: null):', await registerPayment(pendingOrder.id, 'pix', total + 1));
            console.log('Pagamento válido (esperado: Payment):', await registerPayment(pendingOrder.id, 'pix', total));
            console.log('Pagamento duplicado (esperado: null):', await registerPayment(pendingOrder.id, 'card', total));
            console.log('Consulta do pagamento:', await findPaymentByOrderId(pendingOrder.id));
        } else {
            console.log('Nenhum pedido pendente para testar. Crie um com createOrder.');
        }

        console.log('Pagamento de pedido sem pagamento (esperado: null):', await findPaymentByOrderId(999999));
        console.log('Pedidos cadastrados:', await listOrders());

        // ---- Testes de relatórios ----
        await reportProductsInStock();
        await reportProductsOutOfStock();
        await reportOrdersAndSpentByClient();
        await reportQuantitySoldByProduct();
        await reportPendingPaymentOrders();
    } catch (error) {
        console.error('Erro na execução da aplicação:', error);
    } finally {
        await closeDatabase();
        console.log('\nExecução finalizada!');
    }
}

main();
