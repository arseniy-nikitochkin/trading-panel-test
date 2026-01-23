import type { Side } from '@/types';

import { useCallback, useState } from "react";
import { createOrder, getOrderStatus } from '@/api/mock';
import { toast } from 'sonner';

interface Params {
    side: Side;
    entryPrice: string;
    size: string;
    leverage: number;
}

export function useHandleSubmit({ side, size, entryPrice, leverage }: Params) {
    const [loading, setLoading] = useState(false);

    const handleSubmit = useCallback(async () => {
        setLoading(true);
        try {
          const result = await createOrder({
            side,
            entryPrice: Number(entryPrice),
            size: Number(size),
            leverage,
          });
    
          const toastId = toast.loading(`Ордер ${result.orderId} - Проверка статуса...`, {
            description: 'Статус: Ожидание'
          });
    
          // Poll order status
          const pollStatus = async () => {
            try {
              const status = await getOrderStatus(result.orderId);
    
              const statusMessages: Record<string, string> = {
                pending: 'Статус: Ожидание',
                accepted: 'Статус: Принят',
                rejected: `Статус: Отклонен${status.reason ? ` - ${status.reason}` : ''}`,
                filled: `Статус: Исполнен${status.filledSize ? ` - Размер: ${status.filledSize}` : ''}`
              };
    
              const isFinal = status.status === 'filled' || status.status === 'rejected';
    
              if (status.status === 'rejected') {
                toast.error(`Ордер ${result.orderId}`, {
                  id: toastId,
                  description: statusMessages[status.status]
                });
              } else if (status.status === 'filled') {
                toast.success(`Ордер ${result.orderId}`, {
                  id: toastId,
                  description: statusMessages[status.status]
                });
              } else {
                toast.loading(`Ордер ${result.orderId}`, {
                  id: toastId,
                  description: statusMessages[status.status]
                });
              }
    
              // Continue polling if not final
              if (!isFinal) {
                setTimeout(pollStatus, 1000);
              }
            } catch (error) {
              toast.error(`Ордер ${result.orderId}`, {
                id: toastId,
                description: error instanceof Error ? error.message : 'Ошибка при получении статуса ордера'
              });
            }
          };
    
          // Start polling after a short delay
          setTimeout(pollStatus, 500);
        } catch (error) {
          toast.error(error instanceof Error ? error.message : 'Ошибка при создании ордера');
        } finally {
          setLoading(false);
        }
      }, [side, entryPrice, size, leverage]);


    return {
        handleSubmit,
        loading
    }
}
