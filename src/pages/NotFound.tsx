import { useLocation } from "react-router-dom";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Home } from "lucide-react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-gradient-background flex items-center justify-center px-4">
      <div className="text-center space-y-6 max-w-md">
        <div className="text-8xl font-bold bg-gradient-primary bg-clip-text text-transparent">
          404
        </div>
        <h1 className="text-2xl font-bold text-foreground">Page Not Found</h1>
        <p className="text-muted-foreground">
          Looks like this page went viral and disappeared! Let's get you back to creating memes.
        </p>
        <Button asChild variant="secondary" size="lg" className="transition-bounce">
          <a href="/">
            <Home className="w-4 h-4 mr-2" />
            Back to Meme Generator
          </a>
        </Button>
      </div>
    </div>
  );
};

export default NotFound;
