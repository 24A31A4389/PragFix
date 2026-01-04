import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  Wrench,
  Lightbulb,
  Droplet,
  Lock,
  ArrowRight,
  CheckCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { toast } from "sonner";
import {
  verifyPasswordResetCode,
  confirmPasswordReset,
} from "firebase/auth";
import { auth } from "@/lib/firebase";

export default function ResetPassword() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isValidLink, setIsValidLink] = useState<boolean | null>(null);
  const navigate = useNavigate();
  const location = useLocation();

  // Extract oobCode (action code) from query string
  const searchParams = new URLSearchParams(location.search);
  const oobCode = searchParams.get("oobCode");

  useEffect(() => {
    const checkCode = async () => {
      if (!oobCode) {
        toast.error("Invalid or missing reset link");
        navigate("/forgot-password");
        return;
      }

      try {
        // Verify the reset code is valid
        await verifyPasswordResetCode(auth, oobCode);
        setIsValidLink(true);
      } catch {
        setIsValidLink(false);
        toast.error("Invalid or expired reset link");
        navigate("/forgot-password");
      }
    };

    checkCode();
  }, [oobCode, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!password || !confirmPassword) {
      toast.error("Please fill in all fields");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    if (password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }

    if (!oobCode) {
      toast.error("Invalid reset link");
      return;
    }

    setIsLoading(true);
    try {
      // Complete password reset
      await confirmPasswordReset(auth, oobCode, password);
      setIsSuccess(true);
      toast.success("Password updated successfully!");

      setTimeout(() => {
        navigate("/login");
      }, 2000);
    } catch (error: any) {
      const msg = error.message?.toLowerCase() ?? "";
      if (msg.includes("expired") || msg.includes("invalid")) {
        toast.error("This reset link is invalid or expired.");
      } else {
        toast.error("Failed to update password. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  // While verifying link, show nothing special (or you can show a loader)
  if (isValidLink === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <p className="text-muted-foreground">Verifying reset link...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 h-96 w-96 rounded-full bg-accent/5 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 h-96 w-96 rounded-full bg-primary/5 blur-3xl" />
      </div>

      <Card className="w-full max-w-md relative animate-slide-up shadow-xl">
        <CardHeader className="text-center pb-2">
          <div className="mx-auto mb-4 flex items-center justify-center gap-1">
            <Wrench className="h-7 w-7 text-primary" />
            <Lightbulb className="h-7 w-7 text-warning" />
            <Droplet className="h-7 w-7 text-accent" />
          </div>
          <CardTitle className="text-2xl font-bold">
            {isSuccess ? "Password Updated!" : "Reset Password"}
          </CardTitle>
          <CardDescription>
            {isSuccess
              ? "Your password has been updated successfully"
              : "Enter your new password below"}
          </CardDescription>
        </CardHeader>

        {isSuccess ? (
          <CardContent className="space-y-4 pt-4 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-accent/10">
              <CheckCircle className="h-8 w-8 text-accent" />
            </div>
            <p className="text-muted-foreground">
              Redirecting you to the login page...
            </p>
          </CardContent>
        ) : (
          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="password">New Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm New Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="confirmPassword"
                    type="password"
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              <Button
                type="submit"
                variant="accent"
                className="w-full"
                size="lg"
                disabled={isLoading}
              >
                {isLoading ? "Updating..." : "Update Password"}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </CardContent>
          </form>
        )}

        <CardFooter className="justify-center text-sm">
          <p className="text-muted-foreground">
            Remember your password?{" "}
            <Link
              to="/login"
              className="text-accent font-medium hover:underline"
            >
              Sign in
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
