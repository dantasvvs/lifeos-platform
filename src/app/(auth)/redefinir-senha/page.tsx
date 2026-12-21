import type { Metadata } from "next";
import { AuthHeading } from "@/components/auth/auth-heading";
import { NewPasswordForm } from "../auth-forms";

export const metadata: Metadata = { title: "Nova senha", robots: { index: false } };

export default function RedefinirPage() {
  return (
    <>
      <AuthHeading title="Criar nova senha" lead="Escolha uma senha com pelo menos 8 caracteres." />
      <NewPasswordForm />
    </>
  );
}
