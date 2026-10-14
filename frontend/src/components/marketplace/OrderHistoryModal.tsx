import React, { useState, useEffect } from 'react';
import { X, PackageCheck, Clock, MapPin, ReceiptText } from 'lucide-react';
import { api } from '../../services/api';
import type { Order } from '../../services/api';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

interface OrderHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const OrderHistoryModal: React.FC<OrderHistoryModalProps> = ({ isOpen, onClose }) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen) {
      setLoading(true);
      api
        .getMyOrders()
        .then((res) => setOrders(res))
        .catch(() => setOrders([]))
        .finally(() => setLoading(false));
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-craft border border-craft-border max-w-2xl w-full max-h-[85vh] overflow-y-auto shadow-craft-lg relative flex flex-col">
        {/* Header */}
        <div className="p-4 sm:p-6 bg-craft-bg border-b border-craft-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <PackageCheck className="w-5 h-5 text-craft-secondary" />
            <h2 className="font-serif text-lg font-bold text-craft-text">
              My Artisan Purchases & Order History
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full hover:bg-craft-border/50 text-craft-text-muted transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-6 space-y-4">
          {loading ? (
            <div className="text-center py-12 text-xs text-craft-text-muted">
              Retrieving orders from PostgreSQL database...
            </div>
          ) : orders.length === 0 ? (
            <div className="text-center py-12 text-craft-text-muted space-y-2">
              <ReceiptText className="w-10 h-10 mx-auto text-craft-border" />
              <p className="text-sm">No orders recorded yet.</p>
              <p className="text-xs">
                Items you purchase directly support rural craftspeople and will appear here.
              </p>
            </div>
          ) : (
            orders.map((ord) => (
              <div
                key={ord.id}
                className="p-4 rounded-craft bg-white border border-craft-border shadow-craft-sm space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-craft-border/60 pb-2 text-xs">
                  <div>
                    <span className="text-craft-text-muted">Order ID: </span>
                    <strong className="font-mono text-craft-text">{ord.id}</strong>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="forest">{ord.status}</Badge>
                    <span className="text-craft-text-muted flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {new Date(ord.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                {/* Items */}
                <div className="space-y-2">
                  {ord.items.map((item) => (
                    <div key={item.id} className="flex justify-between items-center text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-craft-text">{item.product.title}</span>
                        <span className="text-craft-text-muted">x {item.quantity}</span>
                      </div>
                      <span className="font-serif font-semibold text-craft-text">
                        ₹{Number(item.subtotal).toLocaleString('en-IN')}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Summary & Shipping */}
                <div className="border-t border-craft-border/60 pt-2 flex flex-wrap justify-between items-center text-xs text-craft-text-muted gap-2">
                  <div className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-craft-primary" />
                    <span className="truncate max-w-xs">{ord.shippingAddress}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    {ord.payment && (
                      <span className="text-[11px] bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded border border-emerald-200">
                        {ord.payment.status}
                      </span>
                    )}
                    <span className="font-serif font-bold text-sm text-craft-primary">
                      Total: ₹{Number(ord.totalAmount).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="p-4 bg-craft-bg border-t border-craft-border flex justify-end">
          <Button variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
};
