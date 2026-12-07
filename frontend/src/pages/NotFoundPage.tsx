import { Link } from "react-router-dom";
import { Icon } from "@iconify/react";
import { Button } from "../components/ui/Button";

export default function NotFoundPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center gap-4">
      <Icon
        icon="mingcute:alert-octagon-line"
        className="w-14 h-14 text-slate-300"
      />
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">
          Page not found
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          The page you're looking for doesn't exist.
        </p>
      </div>
      <Link to="/">
        <Button variant="secondary">Back to Dashboard</Button>
      </Link>
    </div>
  );
}
