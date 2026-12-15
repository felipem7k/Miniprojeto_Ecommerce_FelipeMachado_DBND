export type OrderStatus = 'pending' | 'paid' | 'cancelled';

export type PaymentMethod = 'card' | 'boleto' | 'pix';

export interface Client {
    id: number;
    name: string;
    email: string;
    cpf: string;
    createdAt?: Date;
}

export interface Product {
    id: number;
    name: string;
    description: string | null;
    price: number;
    createdAt?: Date;
}

export interface InventoryItem {
    id: number;
    productId: number;
    quantity: number;
    updatedAt?: Date;
}

export interface OrderItemInput {
    productId: number;
    quantity: number;
}

export interface OrderItem {
    id?: number;
    orderId?: number;
    productId: number;
    productName?: string;
    quantity: number;
    unitPrice: number;
}

export interface Order {
    id: number;
    clientId: number;
    clientName?: string;
    status: OrderStatus;
    totalAmount: number;
    orderDate: Date;
    items: OrderItem[];
}

export interface Payment {
    id: number;
    orderId: number;
    paymentMethod: PaymentMethod;
    amount: number;
    paymentDate: Date;
}
