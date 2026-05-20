import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";

const pricingTiers = [
  {
    name: "Starter",
    monthlyPrice: 99,
    yearlyPrice: 950,
    description: "Perfect for getting started",
    cta: "Start Free Trial",
    features: [
      "5 video generations/month",
      "10 image generations/month",
      "Basic AI models",
      "1 project",
      "Community support",
    ],
    highlighted: false,
  },
  {
    name: "Professional",
    monthlyPrice: 299,
    yearlyPrice: 2870,
    description: "For serious creators",
    cta: "Get Professional",
    features: [
      "50 video generations/month",
      "100 image generations/month",
      "All AI models",
      "Unlimited projects",
      "Priority support",
      "Advanced analytics",
      "Custom branding",
    ],
    highlighted: true,
  },
  {
    name: "Studio",
    monthlyPrice: 799,
    yearlyPrice: 7670,
    description: "For production teams",
    cta: "Get Studio",
    features: [
      "Unlimited generations",
      "All AI models",
      "Unlimited projects",
      "Team collaboration",
      "Dedicated support",
      "Advanced analytics",
      "API access",
      "Custom integrations",
    ],
    highlighted: false,
  },
  {
    name: "Enterprise",
    monthlyPrice: null,
    yearlyPrice: null,
    description: "Custom solutions",
    cta: "Contact Sales",
    features: [
      "Everything in Studio",
      "Custom model training",
      "Dedicated infrastructure",
      "SLA guarantee",
      "Custom contracts",
      "White-label options",
      "Unlimited support",
    ],
    highlighted: false,
  },
];

export default function PricingSection() {
  const [isYearly, setIsYearly] = useState(false);

  return (
    <section id="pricing" className="py-20 md:py-32 bg-card border-t border-border">
      <div className="container max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Invest in your
            <br />
            <span className="gradient-text">cinematic vision.</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
            Flexible plans for every creator. All prices in Saudi Riyal (SAR) with VAT support.
          </p>

          {/* Billing Toggle */}
          <div className="flex items-center justify-center gap-4">
            <span className={`text-sm font-medium ${!isYearly ? "text-foreground" : "text-muted-foreground"}`}>
              Monthly
            </span>
            <button
              onClick={() => setIsYearly(!isYearly)}
              className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors ${
                isYearly ? "bg-blue-600" : "bg-muted"
              }`}
            >
              <span
                className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform ${
                  isYearly ? "translate-x-7" : "translate-x-1"
                }`}
              />
            </button>
            <span className={`text-sm font-medium ${isYearly ? "text-foreground" : "text-muted-foreground"}`}>
              Yearly
            </span>
            {isYearly && (
              <span className="ml-2 px-3 py-1 text-xs font-semibold rounded-full bg-green-500/10 text-green-400 border border-green-500/20">
                Save 20%
              </span>
            )}
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {pricingTiers.map((tier, index) => (
            <div
              key={index}
              className={`relative rounded-xl border transition-all duration-300 ${
                tier.highlighted
                  ? "border-blue-500/50 bg-gradient-to-b from-blue-500/10 to-background shadow-lg shadow-blue-500/20 md:scale-105"
                  : "border-border bg-background/50 hover:border-blue-500/30"
              }`}
            >
              {/* Highlighted Badge */}
              {tier.highlighted && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 px-3 py-1 text-xs font-semibold rounded-full bg-blue-600 text-white">
                  Most Popular
                </div>
              )}

              <div className="p-6">
                {/* Tier Name */}
                <h3 className="text-xl font-bold mb-2">{tier.name}</h3>
                <p className="text-sm text-muted-foreground mb-6">{tier.description}</p>

                {/* Price */}
                <div className="mb-6">
                  {tier.monthlyPrice ? (
                    <>
                      <div className="text-4xl font-bold">
                        {isYearly ? tier.yearlyPrice?.toLocaleString() : tier.monthlyPrice.toLocaleString()}
                      </div>
                      <div className="text-sm text-muted-foreground mt-1">
                        SAR {isYearly ? "per year" : "per month"} + VAT
                      </div>
                    </>
                  ) : (
                    <div className="text-2xl font-bold text-blue-400">Custom Pricing</div>
                  )}
                </div>

                {/* CTA Button */}
                <Button
                  className={`w-full mb-6 ${
                    tier.highlighted ? "bg-blue-600 hover:bg-blue-700" : "border-blue-500 text-blue-400 hover:bg-blue-500/10"
                  }`}
                  variant={tier.highlighted ? "default" : "outline"}
                >
                  {tier.cta}
                </Button>

                {/* Features */}
                <div className="space-y-3">
                  {tier.features.map((feature, idx) => (
                    <div key={idx} className="flex items-start gap-3">
                      <Check className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
                      <span className="text-sm text-muted-foreground">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
