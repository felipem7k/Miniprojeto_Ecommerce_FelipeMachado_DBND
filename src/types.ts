export type OrderStatus = 'pending' | 'paid' | 'cancelled';

export type PaymentMethod = 'card' | 'boleto' | 'pix';

export interface IClient {
    id: number;
    name: string;
    email: string;
    cpf: string;
    createdAt?: Date;
}

export class Client implements IClient {
    public readonly id: number;
    public name: string;
    public email: string;
    public cpf: string;
    public readonly createdAt: Date;

    constructor(id: number, name: string, email: string, cpf: string, createdAt: Date = new Date()) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.cpf = cpf;
        this.createdAt = createdAt;
    }

    public getSummary(): string {
        return `[#${this.id}] ${this.name} (${this.email})`;
    }
}

export interface IProduct {
    id: number;
    name: string;
    description: string | null;
    price: number;
    createdAt?: Date;
}

export class Product implements IProduct {
    public readonly id: number;
    public name: string;
    public description: string | null;
    public price: number;
    public readonly createdAt: Date;

    constructor(
        id: number,
        name: string,
        price: number,
        description: string | null = null,
        createdAt: Date = new Date()
    ) {
        this.id = id;
        this.name = name;
        this.price = price;
        this.description = description;
        this.createdAt = createdAt;
    }

    public getFormattedPrice(): string {
        return `R$ ${this.price.toFixed(2)}`;
    }
}

export interface IInventoryItem {
    id: number;
    productId: number;
    quantity: number;
    updatedAt?: Date;
}

export class InventoryItem implements IInventoryItem {
    public readonly id: number;
    public readonly productId: number;
    private _quantity: number;
    public updatedAt: Date;

    constructor(id: number, productId: number, quantity: number, updatedAt: Date = new Date()) {
        this.id = id;
        this.productId = productId;
        this._quantity = quantity;
        this.updatedAt = updatedAt;
    }

    public get quantity(): number {
        return this._quantity;
    }

    public hasStock(amount: number): boolean {
        return this._quantity >= amount;
    }
}

export interface IOrderItemInput {
    productId: number;
    quantity: number;
}

export interface IOrderItem {
    id?: number;
    orderId?: number;
    productId: number;
    productName?: string;
    quantity: number;
    unitPrice: number;
}

export interface IOrder {
    id: number;
    clientId: number;
    clientName?: string;
    status: OrderStatus;
    totalAmount: number;
    orderDate: Date;
    items: IOrderItem[];
}

export class Order implements IOrder {
    public readonly id: number;
    public readonly clientId: number;
    public clientName?: string;
    public status: OrderStatus;
    public totalAmount: number;
    public readonly orderDate: Date;
    public items: IOrderItem[];

    constructor(
        id: number,
        clientId: number,
        status: OrderStatus,
        totalAmount: number,
        orderDate: Date = new Date(),
        items: IOrderItem[] = [],
        clientName?: string
    ) {
        this.id = id;
        this.clientId = clientId;
        this.status = status;
        this.totalAmount = totalAmount;
        this.orderDate = orderDate;
        this.items = items;
        this.clientName = clientName;
    }

    public isCancelled(): boolean {
        return this.status === 'cancelled';
    }
}

export interface IPayment {
    id: number;
    orderId: number;
    paymentMethod: PaymentMethod;
    amount: number;
    paymentDate: Date;
}

export class Payment implements IPayment {
    public readonly id: number;
    public readonly orderId: number;
    public readonly paymentMethod: PaymentMethod;
    public readonly amount: number;
    public readonly paymentDate: Date;

    constructor(
        id: number,
        orderId: number,
        paymentMethod: PaymentMethod,
        amount: number,
        paymentDate: Date = new Date()
    ) {
        this.id = id;
        this.orderId = orderId;
        this.paymentMethod = paymentMethod;
        this.amount = amount;
        this.paymentDate = paymentDate;
    }
}
