import { pool } from './database';
import { Client } from './types';
import { isValidCPF, isValidEmail, isValidName } from './utils';

const hydrateClient = (row: { id: number; name: string; email: string; cpf: string; created_at: Date }): Client => {
    if (!row) {
        throw new Error('Cannot hydrate client: row is null or undefined');
    }

    return {
        id: row.id,
        name: row.name,
        email: row.email,
        cpf: row.cpf,
        createdAt: row.created_at,
    }
};

export const createClient = async (name: string, email: string, cpf: string): Promise<Client | null> => {
    if (!isValidName(name)) {
        console.log(`[ERRO]: Nome "${name}" inválido (mínimo 3 caracteres).`);
        return null;
    }

    if (!isValidEmail(email)) {
        console.log(`[ERRO]: E-mail "${email}" inválido.`);
        return null;
    }

    if (!isValidCPF(cpf)) {
        console.log(`[ERRO]: CPF "${cpf}" inválido.`);
        return null;
    }

    if (await getClientByCPF(cpf)) {
        console.log(`[ERRO]: Já existe um cliente cadastrado com o CPF "${cpf}".`);
        return null;
    }

    if (await getClientByEmail(email)) {
        console.log(`[ERRO]: Já existe um cliente cadastrado com o e-mail "${email}".`);
        return null;
    }

    try {
        const result = await pool.query(
            'INSERT INTO clients (name, email, cpf) VALUES ($1, $2, $3) RETURNING id, name, email, cpf, created_at',
            [name.trim(), email.trim().toLowerCase(), cpf.trim()]
        );

        const row = result.rows[0];
        return hydrateClient(row);
    } catch (error: any) {
        if (error?.code === '23505') {
            console.log(`[ERRO]: Já existe um cliente cadastrado com o e-mail "${email}" ou CPF "${cpf}".`);
            return null;
        }

        console.error('[ERRO]: Falha ao cadastrar cliente:', error);
        return null;
    }
};

export const listClients = async (): Promise<Client[]> => {
    return pool.query('SELECT * FROM clients ORDER BY id ASC')
        .then(result => result.rows.map(row => hydrateClient(row)))
        .catch(error => {
            console.error('[ERRO]: Falha ao listar clientes:', error);
            return [];
        });
};

export const getClientById = async (id: number): Promise<Client | null> => {
    const response = await pool.query('SELECT * FROM clients WHERE id = $1', [id]);
    if (response.rows.length < 1) {
        return null;
    }

    return hydrateClient(response.rows[0]);
};

const getClientByCPF = async (cpf: string): Promise<Client | null> => {
    const response = await pool.query('SELECT * FROM clients WHERE cpf = $1', [cpf.trim()]);
    if (response.rows.length < 1) {
        return null;
    }

    return hydrateClient(response.rows[0]);
}

const getClientByEmail = async (email: string): Promise<Client | null> => {
    const response = await pool.query('SELECT * FROM clients WHERE email = $1', [email.trim().toLowerCase()]);
    if (response.rows.length < 1) {
        return null;
    }

    return hydrateClient(response.rows[0]);
}

export const updateClient = async (id: number, name: string, email: string, cpf: string): Promise<Client | null> => {
    const existingClient = await getClientById(id);
    if (!existingClient) {
        console.log(`[ERRO]: Cliente com ID "${id}" não encontrado.`);
        return null;
    }

    if (!isValidName(name)) {
        console.log(`[ERRO]: Nome "${name}" inválido (mínimo 3 caracteres).`);
        return null;
    }

    if (!isValidEmail(email)) {
        console.log(`[ERRO]: E-mail "${email}" inválido.`);
        return null;
    }

    if (!isValidCPF(cpf)) {
        console.log(`[ERRO]: CPF "${cpf}" inválido.`);
        return null;
    }

    const clientWithSameCPF = await getClientByCPF(cpf);
    if (clientWithSameCPF && clientWithSameCPF.id !== id) {
        console.log(`[ERRO]: Já existe um cliente cadastrado com o CPF "${cpf}".`);
        return null;
    }

    const clientWithSameEmail = await getClientByEmail(email);
    if (clientWithSameEmail && clientWithSameEmail.id !== id) {
        console.log(`[ERRO]: Já existe um cliente cadastrado com o e-mail "${email}".`);
        return null;
    }

    try {
        const result = await pool.query(
            'UPDATE clients SET name = $1, email = $2, cpf = $3 WHERE id = $4 RETURNING id, name, email, cpf, created_at',
            [name, email.trim().toLowerCase(), cpf.trim(), id]
        );

        if (result.rows.length < 1) {
            console.log(`[ERRO]: Falha ao atualizar cliente com ID "${id}".`);
            return null;
        }

        return hydrateClient(result.rows[0]);
    } catch (error: any) {
        if (error?.code === '23505') {
            console.log(`[ERRO]: Já existe um cliente cadastrado com o e-mail "${email}" ou CPF "${cpf}".`);
            return null;
        }

        console.error('[ERRO]: Falha ao atualizar cliente:', error);
        return null;
    }
};

export const deleteClient = async (id: number): Promise<boolean> => {
    const existingClient = await getClientById(id);
    if (!existingClient) {
        console.log(`[ERRO]: Cliente com ID "${id}" não encontrado.`);
        return false;
    }

    try {
        await pool.query('DELETE FROM clients WHERE id = $1', [id]);
        return true;
    } catch (error) {
        console.error('[ERRO]: Falha ao deletar cliente:', error);
        return false;
    }
};
