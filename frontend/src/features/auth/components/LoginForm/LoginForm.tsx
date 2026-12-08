import { zodResolver } from "@hookform/resolvers/zod";
import { type SubmitHandler, useForm } from "react-hook-form";
import Alert from "../../../../ui/components/Alert/Alert";
import InputField from "../../../../ui/components/Form/InputField/InputField";
import TextButton from "../../../../ui/components/TextButton/TextButton";
import { useLogin } from "../../hooks/auth-hooks";
import { loginFormSchema, type LoginFormValues } from "./schema";

export default function LoginForm() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
  });

  const { mutate: loginUser, isPending, isError, error } = useLogin();

  const onSubmit: SubmitHandler<LoginFormValues> = (data) => {
    loginUser(data);
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="flex flex-col gap-5 w-full"
    >
      {isError && (
        <Alert variant="error" title="Login failed">
          {error?.message || "Unable to log in. Please try again."}
        </Alert>
      )}
      <div className="flex flex-col gap-4 w-full">
        <InputField
          id="email"
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          required
          disabled={isPending}
          registration={register("email")}
          error={errors.email?.message}
        />
        <InputField
          id="password"
          label="Password"
          type="password"
          autoComplete="current-password"
          placeholder="Enter your password"
          required
          disabled={isPending}
          registration={register("password")}
          error={errors.password?.message}
        />
      </div>
      <TextButton type="submit" size="lg" disabled={isPending}>
        {isPending ? "Logging in..." : "Log in"}
      </TextButton>
    </form>
  );
}
