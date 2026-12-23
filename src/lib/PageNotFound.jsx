import { Link } from 'react-router-dom';
import { useLocation } from 'react-router-dom';
import { Home } from 'lucide-react';

export default function PageNotFound() {
  const location = useLocation();
  const pageName = location.pathname.replace(/^\//, '');

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-b from-gray-950 via-gray-900 to-gray-950 text-white">
      <div className="max-w-md w-full bg-gray-900/80 border border-gray-800 rounded-2xl p-8 text-center space-y-6">
        <div className="space-y-2">
          <h1 className="text-7xl font-bold text-emerald-500/80">404</h1>
          <div className="h-0.5 w-16 bg-gray-700 mx-auto" />
        </div>

        <div className="space-y-2">
          <h2 className="text-2xl font-semibold text-white">Page Not Found</h2>
          <p className="text-sm text-gray-400 leading-relaxed">
            The page <span className="font-medium text-emerald-400">&quot;{pageName}&quot;</span> could not be found in EV Battery Shield.
          </p>
        </div>

        <div className="pt-2">
          <Link
            to="/"
            className="inline-flex items-center px-5 py-2.5 text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors"
          >
            <Home className="w-4 h-4 mr-2" />
            Go to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}