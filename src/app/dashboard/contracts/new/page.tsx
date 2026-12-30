
import { Suspense } from "react";
import ContractCreateForm from "./ContractCreateForm";

export default function NewContractPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#080D1B] text-white flex items-center justify-center">
          Loading...
        </main>
      }
    >
      <ContractCreateForm />
    </Suspense>
  );
}
