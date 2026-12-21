
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";
import { useNavigate } from "react-router";

import logo from "@/assets/logo.webp";
import Text from "@/components/text";
import { Button } from "@/components/button";
import { loginCards } from "@/data/logincard";
import LoginCard from "@/components/logincard";
import { userSchema, type User } from "@/schema/auth";
import { zodResolver } from "@hookform/resolvers/zod";
import { ControllerField } from "@/components/controller";
import { useAuth } from "@/provider/useAuth";

function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<User>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = (data: User) => {
    // Temporary local sign-in until the authentication API is available.
    login({ email: data.email }, "temporary-local-session");
    navigate("/dashboard", { replace: true });
  };

  return (
    <main
      className="relative isolate flex h-svh min-h-0 w-full items-center justify-between overflow-hidden bg-cover bg-center px-[9.2vw] py-12 text-left text-primary max-[1050px]:px-[4vw] max-[1050px]:py-8 max-[900px]:h-auto max-[900px]:min-h-svh max-[900px]:justify-center max-[900px]:overflow-y-auto max-[900px]:px-6 max-[900px]:py-8 max-[760px]:bg-[position:43%_center] max-[760px]:px-4 max-[760px]:py-6"
      style={{
        backgroundImage: "url('/images/login.webp')",
      }}
    >
      <section
        className="relative z-[1] flex min-w-0 flex-1 translate-x-3 -translate-y-8 flex-col max-[1050px]:translate-x-1 max-[1050px]:-translate-y-4 max-[900px]:hidden"
        aria-label="About Hamro Samuh"
      >
        <div className="max-w-[560px]">
          <div className="mb-8 flex items-center gap-1 max-[1050px]:mb-6">
            <img
              className="size-[76px] shrink-0 -translate-x-3 object-contain"
              src={logo}
              alt="Hamro Samuh logo"
              width={76}
              height={76}
              loading="eager"
              fetchPriority="high"
              decoding="async"
            />

            <div className="flex -translate-y-1 flex-col">
              <Text
                size="lg"
                weight="bold"
                className="tracking-[0.1px] text-brand"
              >
                HAMRO SAMUH
              </Text>
              <Text size="sm" className="text-brand">
                Together We Grow
              </Text>
            </div>
          </div>

          <Text
            size="3xl"
            weight="bold"
            className="m-0 whitespace-nowrap text-[clamp(48px,6vw,82px)] leading-[1.02] tracking-[-3.2px] text-brand max-[1050px]:text-[clamp(48px,6vw,64px)]"
          >
            Hamro Samuh
          </Text>

          <Text className="text-[clamp(25px,2.8vw,37px)] leading-[1.15] font-semibold text-brand">
            Together We Grow
          </Text>

          <span className="mt-2 mb-2 block h-0.5 w-[min(340px,85%)]" />

          <Text className="text-[20px] leading-[1.25] font-medium text-brand">
            Join your community, manage savings,
            <br />
            and achieve more together.
          </Text>

          <div className="mt-5 flex gap-7">
            {loginCards.map((item, index) => (
              <LoginCard
                key={index}
                icon={item.icon}
                title={item.title}
              />
            ))}
          </div>
        </div>
      </section>

      <section
        className="relative z-[1] flex w-[clamp(390px,33vw,460px)] shrink-0 -translate-x-3 flex-col items-stretch rounded-[30px] border border-white/90 bg-white/[0.96] px-[34px] pt-[32px] pb-6 text-card shadow-md max-[1050px]:w-[420px] max-[1050px]:-translate-x-2 max-[1050px]:px-[30px] max-[900px]:translate-x-0 max-[760px]:w-full max-[760px]:max-w-[420px] max-[760px]:rounded-[25px] max-[760px]:px-[clamp(20px,6vw,30px)]"
        aria-labelledby="login-heading"
      >
        <header className="mb-[22px] text-center">
          <Text
            size="xl"
            weight="semibold"
            className="mb-1 leading-[1.25] tracking-[-0.5px] text-heading"
          >
            Welcome Back!
          </Text>

          <Text size="sm" weight="normal" className="text-primary">
            Sign in to your account to continue
          </Text>
        </header>

        <form
          className="flex flex-col"
          onSubmit={handleSubmit(onSubmit)}
        >
          <ControllerField
            name="email"
            control={control}
            label="Email"
            icon={Mail}
            type="email"
            placeholder="Enter your email"
            autoComplete="email"
          />

          <ControllerField
            name="password"
            control={control}
            label="Password"
            icon={Lock}
            type={showPassword ? "text" : "password"}
            placeholder="Enter your password"
            autoComplete="current-password"
            rightIcon={showPassword ? EyeOff : Eye}
            onRightIconClick={() =>
              setShowPassword((previous) => !previous)
            }
          />

          <a
            className="mt-[-10px] mb-3 self-end text-xs font-semibold text-brand-accent no-underline hover:underline"
            href="#forgot-password"
          >
            <Text
              as="span"
              size="xs"
              weight="semibold"
              className="text-brand-accent"
            >
              Forgot Password?
            </Text>
          </a>

          <Button
            className="flex min-h-[52px] items-center justify-center gap-[11px] rounded-[14px] border-0 bg-gradient-to-r from-brand-accent to-brand text-base font-bold text-white transition active:translate-y-px hover:brightness-[0.97] disabled:cursor-not-allowed disabled:opacity-60"
            type="submit"
            disabled={isSubmitting}
          >
            <Text as="span" size="sm" weight="medium" className="text-white">
              {isSubmitting ? "Logging in..." : "Login"}
            </Text>
          </Button>
        </form>
      </section>
    </main>
  );
}

export default Login;
