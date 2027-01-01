export type TransactionStatus = "menunggu" | "berhasil" | "kedaluwarsa" | "gagal";
export type TicketStatus = "aktif" | "digunakan" | "kedaluwarsa";

export type TicketRecord = {
  id: string;
  ticket_code: string;
  status: TicketStatus;
  used_at: string | null;
};

export type TransactionRecord = {
  id: string;
  order_id: string;
  user_id: string;
  destination_id: string;
  destination_name: string;
  visit_date: string;
  quantity: number;
  unit_price: number;
  subtotal?: number;
  service_fee?: number;
  discount?: number;
  points_used?: number;
  traveler_type?: "wisnus" | "wisman";
  ticket_type?: string;
  event_id?: string | null;
  total: number;
  payment_status: TransactionStatus;
  gateway_status: string | null;
  payment_type: string | null;
  snap_redirect_url: string | null;
  paid_at: string | null;
  expired_at: string | null;
  created_at: string;
  digital_tickets?: TicketRecord[];
};

const memoryTransactions = new Map<string, TransactionRecord>();

export function getMemoryTransactions(userId?: string) {
  return [...memoryTransactions.values()]
    .filter((transaction) => !userId || transaction.user_id === userId)
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export function getMemoryTransaction(id: string) {
  return memoryTransactions.get(id) ?? null;
}

export function getMemoryTransactionByOrder(orderId: string) {
  return [...memoryTransactions.values()].find((item) => item.order_id === orderId) ?? null;
}

export function saveMemoryTransaction(transaction: TransactionRecord) {
  memoryTransactions.set(transaction.id, transaction);
}
