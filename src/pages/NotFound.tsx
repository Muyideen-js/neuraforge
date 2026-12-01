import { Link } from "react-router-dom";
import { LogoMark } from "../components/ui";

export default function NotFound() {
  return (
    <div className="container-x flex min-h-[60vh] flex-col items-center justify-center text-center">
      <LogoMark className="h-16 w-16" />
      <h1 className="mt-6 font-mono text-5xl font-bold text-primary">404</h1>
      <p className="mt-2 text-muted">No agent lives at this address. Yet.</p>
      <div className="mt-6 flex gap-3">
        <Link to="/agents" className="btn-primary">Browse agents</Link>
        <Link to="/builder" className="btn-ghost">Build one</Link>
      </div>
    </div>
  );
}
