import { PricingTable } from "@clerk/nextjs";

export default function PricingPage() {
  return (
    <main className="flex flex-1 flex-col items-center px-4 py-16">
      <div className="mb-10 text-center">
        <h1 className="text-3xl font-bold tracking-tight text-white">
          Simple, transparent pricing
        </h1>
        <p className="mt-3 text-sm text-white/60">
          Choose the plan that fits your study goals.
        </p>
      </div>
      <div className="w-full max-w-4xl">
        <PricingTable />
      </div>
    </main>
  );
}
