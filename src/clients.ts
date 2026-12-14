import { pool } from './database';
import { Client } from './types';

export const createClient = async (name: string, email: string, cpf: string): Promise<Client | null> => {
    void pool;
    void name;
    void email;
    void cpf;
    throw new Error('Not implemented: createClient');
};

export const listClients = async (): Promise<Client[]> => {
    void pool;
    throw new Error('Not implemented: listClients');
};

export const findClientById = async (id: number): Promise<Client | null> => {
    void pool;
    void id;
    throw new Error('Not implemented: findClientById');
};

export const updateClient = async (id: number, name: string, email: string, cpf: string): Promise<Client | null> => {
    void pool;
    void id;
    void name;
    void email;
    void cpf;
    throw new Error('Not implemented: updateClient');
};

export const deleteClient = async (id: number): Promise<boolean> => {
    void pool;
    void id;
    throw new Error('Not implemented: deleteClient');
};
