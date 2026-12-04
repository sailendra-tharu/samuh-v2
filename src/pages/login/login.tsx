import { useState } from 'react'
import { Controller, useForm, type SubmitHandler } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Eye, EyeOff, Handshake, LogIn, LockKeyhole, Mail, PiggyBank, ShieldCheck, Users } from 'lucide-react'
import { Input } from '../../components/ui/input'
import { Button } from '../../components/ui/button'
import hamroSamuhLogo from '../../assets/hamro-samuh-logo.svg'
import loginImage from '../../assets/login.png'

const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Email is required.')
    .email('Enter a valid email address.'),
  password: z
    .string()
    .min(1, 'Password is required.')
    .min(6, 'Password must be at least 6 characters.'),
})

type LoginValues = z.infer<typeof loginSchema>

const features = [
  { icon: Users, label: 'Community Management', title: <>Community<br />Management</> },
  { icon: PiggyBank, label: 'Savings Together', title: <>Savings<br />Together</> },
  { icon: Handshake, label: 'Financial Support', title: <>Financial<br />Support</> },
]

export default function Login() {
  const [showPassword, setShowPassword] = useState(false)
  const { control, handleSubmit, formState: { isSubmitting } } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
    mode: 'onBlur',
  })

  const onSubmit: SubmitHandler<LoginValues> = async (values) => {
    console.log('Login values:', values)
  }

  return (
    <main
      className="relative flex min-h-svh items-center justify-center overflow-hidden bg-white bg-cover bg-center bg-no-repeat px-4 py-6 font-[Inter] text-[#17283a] sm:px-6 md:px-0 md:py-0"
      style={{ backgroundImage: `url(${loginImage})` }}
    >
      <header className="absolute top-5 right-[5%] left-[6.3%] z-10 hidden items-center justify-between md:flex lg:top-6">
        <div className="flex items-center gap-3">
          <img src={hamroSamuhLogo} alt="Hamro Samuh" className="size-14 object-contain lg:size-16" />
          <div className="leading-none">
            <strong className="block text-xl font-extrabold leading-tight text-[#168c43] lg:text-[22px]">HAMRO SAMUH</strong>
            <span className="mt-1 block text-xs text-[#23ad5e] lg:text-[13px]">Together We Grow</span>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs font-semibold text-[#168c43] lg:text-[13px]">
          <ShieldCheck className="size-[19px] fill-[#168c43] text-white" />
          Secure &amp; Trusted
        </div>
      </header>

      <aside className="hidden flex-col md:absolute md:top-[23.5%] md:left-[6.7%] md:flex">

        <h1 className="m-0 text-[clamp(42px,5vw,74px)] font-extrabold leading-[1.02] tracking-tight text-[#17283a]">
          Hamro <span className="text-[#20a45a]">Samuh</span>
        </h1>
        <h2 className="mt-2 mb-5 text-[clamp(24px,2.4vw,34px)] font-semibold text-[#33435a]">
          Together We Grow
        </h2>
        <p className="max-w-[560px] text-[clamp(16px,1.35vw,20px)] leading-[1.5] text-[#405064]">
          Join your community, manage savings,<br />and achieve more together.
        </p>

        <div className="mt-8 flex gap-4 lg:gap-8">
          {features.map(({ icon: Icon, title, label }) => (
            <div key={label} className="flex w-[118px] flex-col items-center text-center text-[#21415f] lg:w-[130px]">
              <span className="grid size-[52px] place-items-center rounded-[16px] bg-gradient-to-br from-[#dffbea] to-[#b9f5d1] text-[#008b43] shadow-[0_4px_10px_rgba(31,164,83,.06)]">
                <Icon className="size-[27px]" strokeWidth={2.15} />
              </span>
              <b className="mt-2 text-[15px] leading-[1.25]">{title}</b>
            </div>
          ))}
        </div>
      </aside>

      <section
        className="relative z-10 w-full max-w-[430px] rounded-2xl border border-[#1d8045]/5 bg-white/98 px-5 py-6 text-center shadow-[0_12px_34px_rgba(31,73,49,.12)] sm:px-7 md:absolute md:top-[15.4%] md:right-[12.2%] md:h-[584px] md:w-[502px] md:max-w-none md:rounded-[24px] md:px-[38px] md:py-6"
        aria-label="Login form"
      >
        <div className="mb-4 md:mb-[18px]">
          
          <h1 className="mt-3 mb-1 text-[24px] font-bold leading-[1.2] text-[#17283a] sm:text-[26px]">
            Welcome Back!
          </h1>
          <p className="text-sm text-[#657187] sm:text-[15px]">
            Sign in to your account to continue
          </p>
        </div>

        <form className="text-left" onSubmit={handleSubmit(onSubmit)} noValidate>
          <Controller
            name="email"
            control={control}
            render={({ field, fieldState }) => (
              <div>
                <label className="mb-[7px] block text-sm font-bold text-[#26384e]" htmlFor="email">
                  Email
                </label>
                <div className="relative flex h-12 items-center">
                  <Mail className="absolute left-[15px] z-10 size-[19px] text-[#7d8ca1]" aria-hidden="true" />
                  <Input
                    {...field}
                    id="email"
                    type="email"
                    placeholder="Enter your email"
                    autoComplete="email"
                    aria-invalid={fieldState.invalid}
                    className="h-12 pl-12 pr-11 text-sm text-[#17283a]"
                  />
                </div>
                {fieldState.error && (
                  <p className="mt-1 text-xs text-[#b42318]" role="alert">
                    {fieldState.error.message}
                  </p>
                )}
              </div>
            )}
          />

          <Controller
            name="password"
            control={control}
            render={({ field, fieldState }) => (
              <div className="mt-4">
                <label className="mb-[7px] block text-sm font-bold text-[#26384e]" htmlFor="password">
                  Password
                </label>
                <div className="relative flex h-12 items-center">
                  <LockKeyhole className="absolute left-[15px] z-10 size-[19px] text-[#7d8ca1]" aria-hidden="true" />
                  <Input
                    {...field}
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    aria-invalid={fieldState.invalid}
                    className="h-12 pl-12 pr-11 text-sm text-[#17283a]"
                  />
                  <button
                    className="absolute right-3 z-10 grid size-7 cursor-pointer place-items-center border-0 bg-transparent text-[#8795a8]"
                    type="button"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((visible) => !visible)}
                  >
                    {showPassword ? <Eye className="size-[19px]" /> : <EyeOff className="size-[19px]" />}
                  </button>
                </div>
                {fieldState.error && (
                  <p className="mt-1 text-xs text-[#b42318]" role="alert">
                    {fieldState.error.message}
                  </p>
                )}
              </div>
            )}
          />

          <button
            className="float-right mt-2 mb-3 cursor-pointer border-0 bg-transparent text-[13px] font-bold text-[#19a14f]"
            type="button"
          >
            Forgot Password?
          </button>

          <Button
            className="clear-both h-[42px] w-full rounded-lg border-0 bg-[#249f56] text-sm font-bold text-white hover:bg-[#1c8f4b]"
            type="submit"
            disabled={isSubmitting}
          >
            <LogIn /> {isSubmitting ? 'Signing in...' : 'Login'}
          </Button>
        </form>

        <div className="my-[5px] flex h-[22px] items-center text-[13px] text-[#8190a3]">
          <span className="h-px flex-1 bg-[#dfe3ea]" />
          <span className="mx-[10px]">or</span>
          <span className="h-px flex-1 bg-[#dfe3ea]" />
        </div>

        <Button
          className="h-[42px] w-full gap-2 rounded-lg border border-[#ccd4df] bg-white text-sm font-bold text-[#26384e]"
          type="button"
          variant="outline"
        >
          <span className="text-xl font-extrabold text-[#4285f4]">G</span>
          Continue with Google
        </Button>

        <p className="mt-4 text-xs text-[#657187] sm:text-[13px]">
          Don&apos;t have an account?{' '}
          <button className="cursor-pointer border-0 bg-transparent font-bold text-[#1c9a50]" type="button">
            Join Our Samuh
          </button>
        </p>
      </section>
    </main>
  )
}
