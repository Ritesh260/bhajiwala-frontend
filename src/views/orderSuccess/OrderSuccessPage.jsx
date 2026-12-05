
import { Suspense } from "react";
import OrderSuccessContent, {
  OrderSuccessSkeleton,
} from "./OrderSuccessContent";

export default function OrderSuccessPage() {
  return (
    <Suspense
      fallback={<OrderSuccessSkeleton />}
    >
      <OrderSuccessContent />
    </Suspense>
  );
}
