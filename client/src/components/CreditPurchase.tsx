import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Check, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface CreditPurchaseProps {
  onClose: () => void;
}

const CREDIT_PACKAGES = [
  {
    id: "starter",
    name: "Starter",
    credits: 1000,
    price: "99 SAR",
    description: "Perfect for trying out",
    popular: false,
  },
  {
    id: "popular",
    name: "Popular",
    credits: 5000,
    price: "399 SAR",
    description: "Most popular choice",
    popular: true,
  },
  {
    id: "professional",
    name: "Professional",
    credits: 15000,
    price: "999 SAR",
    description: "For serious creators",
    popular: false,
  },
  {
    id: "enterprise",
    name: "Enterprise",
    credits: 50000,
    price: "2,499 SAR",
    description: "Unlimited potential",
    popular: false,
  },
];

export function CreditPurchase({ onClose }: CreditPurchaseProps) {
  const [selectedPackage, setSelectedPackage] = useState<string | null>(null);
  const [customAmount, setCustomAmount] = useState("");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const createRequest = trpc.credits.createPurchaseRequest.useMutation();

  const handlePurchase = async (packageId: string) => {
    const pkg = CREDIT_PACKAGES.find((p) => p.id === packageId);
    if (!pkg) return;

    setIsSubmitting(true);
    try {
      await createRequest.mutateAsync({
        packageId,
        customAmount: undefined,
        notes: `Purchasing ${pkg.name} package (${pkg.credits} credits)`,
      });

      toast.success("Purchase request created! We'll contact you soon with payment details.");
      onClose();
    } catch (error) {
      toast.error("Failed to create purchase request. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCustomPurchase = async () => {
    if (!customAmount || isNaN(Number(customAmount))) {
      toast.error("Please enter a valid credit amount");
      return;
    }

    setIsSubmitting(true);
    try {
      await createRequest.mutateAsync({
        packageId: "custom",
        customAmount: Number(customAmount),
        notes,
      });

      toast.success("Custom purchase request created! We'll contact you soon.");
      onClose();
    } catch (error) {
      toast.error("Failed to create purchase request. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-2xl bg-slate-900 border-slate-800">
        <DialogHeader>
          <DialogTitle className="text-2xl">Buy Credits</DialogTitle>
          <DialogDescription>
            Choose a package or request a custom amount. We'll contact you with payment details.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Package Selection */}
          <div>
            <h3 className="text-sm font-semibold text-slate-300 mb-4">Select a Package</h3>
            <div className="grid grid-cols-2 gap-4">
              {CREDIT_PACKAGES.map((pkg) => (
                <Card
                  key={pkg.id}
                  className={`relative p-4 cursor-pointer transition-all ${
                    selectedPackage === pkg.id
                      ? "bg-gradient-to-br from-blue-500/20 to-purple-500/20 border-blue-500/50"
                      : "bg-slate-800/50 border-slate-700 hover:border-slate-600"
                  } ${pkg.popular ? "ring-2 ring-yellow-500/50" : ""}`}
                  onClick={() => setSelectedPackage(pkg.id)}
                >
                  {pkg.popular && (
                    <div className="absolute -top-2 -right-2 px-2 py-1 bg-yellow-500 text-yellow-900 text-xs font-bold rounded-full">
                      Popular
                    </div>
                  )}
                  <div className="space-y-2">
                    <p className="font-semibold text-white">{pkg.name}</p>
                    <p className="text-2xl font-bold text-blue-300">{pkg.credits.toLocaleString()}</p>
                    <p className="text-sm text-slate-400">{pkg.price}</p>
                    <p className="text-xs text-slate-500">{pkg.description}</p>
                  </div>
                  {selectedPackage === pkg.id && (
                    <div className="absolute top-2 right-2 p-1 bg-blue-500 rounded-full">
                      <Check className="w-4 h-4 text-white" />
                    </div>
                  )}
                </Card>
              ))}
            </div>
          </div>

          {/* Custom Amount */}
          <div className="border-t border-slate-700 pt-6">
            <h3 className="text-sm font-semibold text-slate-300 mb-4">Or Request Custom Amount</h3>
            <div className="space-y-3">
              <div>
                <label className="text-sm text-slate-400 mb-2 block">Number of Credits</label>
                <Input
                  type="number"
                  placeholder="e.g., 25000"
                  value={customAmount}
                  onChange={(e) => setCustomAmount(e.target.value)}
                  className="bg-slate-800 border-slate-700"
                />
              </div>
              <div>
                <label className="text-sm text-slate-400 mb-2 block">Additional Notes (Optional)</label>
                <Textarea
                  placeholder="Any special requirements or questions?"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="bg-slate-800 border-slate-700 resize-none"
                  rows={3}
                />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4 border-t border-slate-700">
            <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </Button>
            {selectedPackage && (
              <Button
                onClick={() => handlePurchase(selectedPackage)}
                disabled={isSubmitting}
                className="flex-1 gap-2"
              >
                {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                Request {CREDIT_PACKAGES.find((p) => p.id === selectedPackage)?.name} Package
              </Button>
            )}
            {customAmount && (
              <Button
                onClick={handleCustomPurchase}
                disabled={isSubmitting}
                className="flex-1 gap-2"
              >
                {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                Request {customAmount} Credits
              </Button>
            )}
          </div>

          {/* Info */}
          <div className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/20">
            <p className="text-xs text-blue-300">
              ℹ️ After submitting your request, we'll contact you within 24 hours with payment details and next steps.
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
