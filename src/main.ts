import { createClient, listClients } from './clients';
import { closeDatabase, initDatabase } from './database';
import { createProduct, listProducts } from './products';

async function main(): Promise<void> {
    try {
        await initDatabase();

        // Cadastro de clientes e produtos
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

        console.log('Clientes:', await listClients());
        console.log('Produtos:', await listProducts());
    } catch (error) {
        console.error('Erro na execução da aplicação:', error);
    } finally {
        await closeDatabase();
        console.log('\nExecução finalizada!');
    }
}

main();
