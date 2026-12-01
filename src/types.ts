export type Categoria = "Eletrônicos" | "Roupas" | "Calçados";

export type DbCliente = {
    id_cliente: number;
    nome: string;
    email: string;
    cpf: string;
    criado_em: Date;
}

export type Cliente = {
    id: number;
    nome: string;
    email: string;
    cpf: string;
}

export type Produto = {
    id: number;
    nome: string;
    categoria: Categoria;
    preco: number;
    estoque: number;
}

export type Carrinho = {
    clienteId: number;
    itens: ItemCarrinho[];
}

export type ItemCarrinho = {
    produtoId: number;
    quantidade: number;
}

export type DbItemPedido = {
    id_pedido: number;
    id_produto: number;
    quantidade: number;
    preco_unitario: number;
}

export type ItemPedido = {
    produtoId: number;
    quantidade: number;
    precoUnitario: number;
}

export type StatusPedido = "pendente" | "entregue" | "cancelado";

export type DbPedido = {
    id_pedido: number;
    id_cliente: number;
    id_endereco_entrega: number | null;
    status: StatusPedido;
    data_pedido: Date;
}

export interface DbPedidoDetalhado extends DbPedido {
    id_pedido: number;
    id_cliente: number;
    id_endereco_entrega: number | null;
    data_pedido: Date;
    status: StatusPedido;
    id_produto: number;
    quantidade: number;
    preco_unitario: number;
    nome: string;
    nome_produto: string;
}

export type Pedido = {
    id: number;
    clienteId: number;
    enderecoId: number | null;
    itens: ItemPedido[];
    total: number;
    data: Date;
}

export type ResumoVendas = {
    quantidadePedidos: number;
    totalFaturado: number;
}

export type ProdutoVendido = {
    produtoId: number;
    quantidade: number;
    receita: number;
}
