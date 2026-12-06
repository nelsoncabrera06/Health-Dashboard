import ResetPassword from "../../components/ResetPassword";
import "./reset-password.css";

export const metadata = {
  title: "Cambiar contraseña — Nutrition Dashboard",
  description: "Elegí una contraseña nueva para tu cuenta.",
  robots: { index: false, follow: false },
};

export default function ResetPasswordPage() {
  return <ResetPassword />;
}
