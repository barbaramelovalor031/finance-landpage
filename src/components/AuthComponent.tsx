import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LogIn, Shield, Database, Lock } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

export const AuthComponent = () => {
  const { login, loading, error } = useAuth();
  const organizationName = import.meta.env.VITE_ORGANIZATION_NAME || "Your Organization";
  const allowedDomain = import.meta.env.VITE_ALLOWED_DOMAIN;

  const handleLogin = async () => {
    try {
      await login();
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        {/* Header with logo */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center space-x-3 mb-4">
            <img 
              src="/valor-logo.jpg" 
              alt="Valor Logo" 
              className="h-12 w-12 object-contain rounded-lg"
            />
            <h1 className="text-3xl font-bold text-gray-900">
              Finance Landpage
            </h1>
          </div>
          <p className="text-gray-600">
            Quick access to documents and resources
          </p>
        </div>

        {/* Main login card */}
        <Card className="border border-gray-200 shadow-lg">
          <CardHeader className="text-center">
            <CardTitle className="text-xl font-semibold text-gray-900">
              Sign in to {organizationName}
            </CardTitle>
            <CardDescription>
              {allowedDomain 
                ? `Use your ${allowedDomain} account to access your projects`
                : "Use your Google account to access your projects"
              }
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-6">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}
            
            <Button
              onClick={handleLogin}
              disabled={loading}
              className="w-full bg-[#394462] hover:bg-[#2a3347] text-white font-medium py-3 rounded-lg flex items-center justify-center gap-3"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <LogIn className="w-5 h-5" />
              )}
              {loading ? 'Signing in...' : 'Sign in with Google'}
            </Button>

            {/* Security features */}
            <div className="pt-4 border-t border-gray-200">
              <h3 className="text-sm font-medium text-gray-900 mb-3">
                Security Features
              </h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-sm text-gray-600">
                  <Shield className="w-4 h-4 text-green-600" />
                  <span>End-to-end encryption for sensitive links</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-600">
                  <Database className="w-4 h-4 text-blue-600" />
                  <span>Secure Google Cloud storage</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-600">
                  <Lock className="w-4 h-4 text-purple-600" />
                  <span>Audit logging and access control</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center mt-6 text-sm text-gray-500">
          <p>Secured by Google Cloud Platform</p>
          {allowedDomain && (
            <p className="mt-1">Access restricted to {allowedDomain} accounts</p>
          )}
        </div>
      </div>
    </div>
  );
};
