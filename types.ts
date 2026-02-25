export enum DeliveryStatus {
  AVAILABLE = 'AVAILABLE', // Disponível para aceite
  PENDING = 'PENDING',     // Aceito / Em rota
  COMPLETED = 'COMPLETED',
  CANCELED = 'CANCELED'
}

export interface Address {
  fullAddress: string;
  cep: string;
  city?: string;
  notes?: string;
  lat?: number;
  lng?: number;
}

export interface Delivery {
  id: string;
  orderNumber?: string; // Novo campo: Número do Pedido
  customerName: string;
  phone: string;
  address: Address;
  status: DeliveryStatus;
  value?: number; // Valor da entrega
  createdAt: number;
  completedAt?: number;
  proof?: {
    photoUrl?: string; // Base64 or URL
    signatureUrl?: string; // Base64 signature image
    receiverName: string;
    receiverDoc?: string; // CPF or RG
    receiverPhone?: string; // New field
    notes?: string;
  };
  distance?: string; // Estimated
  time?: string; // Estimated
}

export interface GeminiOCRResponse {
  orderNumber?: string;
  name: string;
  phone: string;
  address: string;
  cep: string;
  city: string;
  complement?: string;
}