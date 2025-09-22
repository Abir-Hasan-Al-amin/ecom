import { useEffect } from "react";
import { useLocation, Link } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";

interface PaymentResultPageProps {
  status?: "success" | "fail" | "cancel" | "error";
}

export default function PaymentResultPage({ status }: PaymentResultPageProps) {
  const { toast } = useToast();
  const [, navigate] = useLocation();

  useEffect(() => {
    if (!status) return;

    switch (status) {
      case "success":
        toast({
          title: "Payment Successful!",
          description: "Your order has been placed.",
          variant: "default",
        });
        break;
      case "fail":
        toast({
          title: "Payment Failed!",
          description: "Please try again.",
          variant: "destructive",
        });
        break;
      case "cancel":
        toast({
          title: "Payment Cancelled",
          description: "You cancelled the payment.",
          variant: "destructive",
        });
        break;
      case "error":
        toast({
          title: "Payment Error!",
          description: "Something went wrong. Please try again.",
          variant: "destructive",
        });
        break;
    }
  }, [status, toast]);

  const getMessage = () => {
    switch (status) {
      case "success":
        return "Thank you! Your payment was successful.";
      case "fail":
        return "Oops! Payment failed. Please try again.";
      case "cancel":
        return "Payment was cancelled.";
      case "error":
        return "An error occurred during payment.";
      default:
        return "";
    }
  };

  return (
    <section className="flex flex-col items-center justify-center h-screen bg-gray-50">
      <h1 className="text-2xl font-bold mb-4">{getMessage()}</h1>
      <p className="mb-6 text-gray-600">
        You can view your orders or continue shopping.
      </p>
      <div className="flex gap-4">
        <Button asChild>
          <Link href="/dashboard/orders">View Orders</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/products">Continue Shopping</Link>
        </Button>
      </div>
    </section>
  );
}
