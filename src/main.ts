import { closeDatabase, initDatabase } from './database';

async function main(): Promise<void> {
    try {
        await initDatabase();
        console.log('Conexão com o PostgreSQL estabelecida com sucesso!');
    } catch (error) {
        console.error('Erro na execução da aplicação:', error);
    } finally {
        await closeDatabase();
        console.log('\nExecução finalizada!');
    }
}

main();
