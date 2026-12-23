import { Link } from "react-router";

import Text from "@/components/text";

function AccessDenied() {
  return (
    <section className="mx-auto grid min-h-[45vh] max-w-lg place-items-center text-center">
      <div>
        <Text as="h2" size="2xl" weight="bold" className="text-heading">Access not granted</Text>
        <Text className="mt-2 text-slate-500">Ask your administrator to grant access to this page.</Text>
        <Link to="/dashboard" className="mt-5 inline-flex rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700">Return to dashboard</Link>
      </div>
    </section>
  );
}

export default AccessDenied;
