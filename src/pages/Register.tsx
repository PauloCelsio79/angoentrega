import { useState } from "react";
import { RegisterForm, RegisterFormData } from "@/components/RegisterForm";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

const Register = () => {
  const [userType, setUserType] = useState<"client" | "driver">("client");
  const { register, isLoading } = useAuth();

  const handleSubmit = async (data: RegisterFormData) => {
    try {
      await register({
        name: data.name,
        email: data.email,
        phone: data.phone,
        password: data.password,
        province: data.province,
        userType: data.userType,
        vehicleType: data.userType === "driver" ? data.vehicleType : undefined,
        idFront: data.userType === "driver" ? data.idFront : undefined,
        idBack: data.userType === "driver" ? data.idBack : undefined,
        facePhoto: data.userType === "driver" ? data.facePhoto : undefined,
      });
      // O redirecionamento é feito automaticamente pelo useAuth
    } catch (error) {
      // O erro já é tratado e exibido pelo useAuth
      console.error("Erro ao cadastrar:", error);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 py-12 sm:py-20">
        <div className="container max-w-md">
          <div className="glass-card rounded-2xl p-8">
            <RegisterForm
              userType={userType}
              onSubmit={handleSubmit}
              onSwitchType={() => setUserType(userType === "client" ? "driver" : "client")}
              isLoading={isLoading}
            />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Register;
