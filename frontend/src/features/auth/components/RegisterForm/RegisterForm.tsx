import { zodResolver } from "@hookform/resolvers/zod";
import { type SubmitHandler, useForm } from "react-hook-form";
import Alert from "../../../../ui/components/Alert/Alert";
import InputField from "../../../../ui/components/Form/InputField/InputField";
import TextButton from "../../../../ui/components/TextButton/TextButton";
import { useRegister } from "../../hooks/auth-hooks";
import { registerFormSchema, type RegisterFormValues } from "./schema";

export default function RegisterForm() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerFormSchema),
  });

  const { mutate: registerUser, isPending, isError, error } = useRegister();

  const onSubmit: SubmitHandler<RegisterFormValues> = ({
    firstName,
    lastName,
    email,
    password,
  }) => {
    registerUser({ firstName, lastName, email, password });
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="flex flex-col gap-5 w-full"
    >
      {isError && (
        <Alert variant="error" title="Registration failed">
          {error?.message || "Unable to create account. Please try again."}
        </Alert>
      )}
      <div className="flex flex-col gap-4 w-full">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <InputField
            id="firstName"
            label="First name"
            type="text"
            autoComplete="given-name"
            placeholder="Alice"
            required
            disabled={isPending}
            registration={register("firstName")}
            error={errors.firstName?.message}
          />
          <InputField
            id="lastName"
            label="Last name"
            type="text"
            autoComplete="family-name"
            placeholder="Smith"
            required
            disabled={isPending}
            registration={register("lastName")}
            error={errors.lastName?.message}
          />
        </div>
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
        <div className="flex flex-col gap-1">
          <InputField
            id="password"
            label="Password"
            type="password"
            autoComplete="new-password"
            placeholder="Create a strong password"
            required
            disabled={isPending}
            registration={register("password")}
            error={errors.password?.message}
          />
          <p className="font-main text-xs text-pale-purple 3xl:text-base">
            At least 8 characters, with an uppercase letter and a special
            character.
          </p>
        </div>
        <InputField
          id="confirmPassword"
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          placeholder="Re-enter your password"
          required
          disabled={isPending}
          registration={register("confirmPassword")}
          error={errors.confirmPassword?.message}
        />
      </div>
      <TextButton type="submit" size="lg" disabled={isPending}>
        {isPending ? "Creating account..." : "Create account"}
      </TextButton>
    </form>
  );
}
