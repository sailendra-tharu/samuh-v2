import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Controller, useForm, type SubmitHandler } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Eye, EyeOff, Handshake, LockKeyhole, Mail, PiggyBank, ShieldCheck, Users } from 'lucide-react'
import { Input } from '../../components/ui/input'
import { Button } from '../../components/ui/button'
import hamroSamuhLogo from '../../assets/hamro-samuh-logo.svg'
import loginImage from '../../assets/login.png'
import { loginSchema, type LoginValues } from '@/schema/login'
import { routes } from '../../config/routes'
import { useLogin } from '@/hook/login'

const features = [
  { icon: Users, label: 'Community Management', title: <>Community<br />Management</> },
  { icon: PiggyBank, label: 'Savings Together', title: <>Savings<br />Together</> },
  { icon: Handshake, label: 'Financial Support', title: <>Financial<br />Support</> },
]

export default function Login() {
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const { control, handleSubmit, formState: { isSubmitting } } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
    mode: 'onBlur',
  })

  const mutation = useLogin()

  const onSubmit: SubmitHandler<LoginValues> = async (data) => {
    mutation.mutate(data, {
      onSuccess: () => {
        navigate(routes.dashboard, { replace: true })
      },
    })
  }

  return (
    <main
      className="relative flex min-h-svh items-center justify-center overflow-x-hidden bg-white bg-cover bg-center bg-no-repeat px-4 py-6 font-[Inter] text-[#17283a] sm:px-6 min-[1400px]:px-0 min-[1400px]:py-0"
      style={{ backgroundImage: `url(${loginImage})` }}
    >
      <div className="pointer-events-none absolute inset-x-0 bottom-[37%] hidden h-44 bg-[radial-gradient(ellipse_at_12%_100%,rgba(255,255,255,.95)_0_18%,transparent_19%),radial-gradient(ellipse_at_33%_100%,rgba(255,255,255,.9)_0_17%,transparent_18%),radial-gradient(ellipse_at_56%_100%,rgba(255,255,255,.9)_0_18%,transparent_19%),radial-gradient(ellipse_at_85%_100%,rgba(255,255,255,.8)_0_18%,transparent_19%)] min-[1400px]:block" />
      <div className="pointer-events-none absolute top-[12%] left-[50%] hidden rotate-[-8deg] text-3xl tracking-[.45em] text-[#047a75] opacity-85 min-[1400px]:block">⌁⌁⌁</div>

      <header className="absolute top-[3%] right-[3.8%] left-[9.7%] z-10 hidden items-center justify-between min-[1400px]:flex">
        <div className="flex items-center gap-3">
          <img src={hamroSamuhLogo} alt="Hamro Samuh" className="size-14 object-contain lg:size-16" />
          <div className="leading-none">
            <strong className="block text-xl font-extrabold leading-tight text-[#168c43] lg:text-[22px]">HAMRO SAMUH</strong>
            <span className="mt-1 block text-xs text-[#23ad5e] lg:text-[13px]">Together We Grow</span>
          </div>
        </div>
        <div className="flex items-center gap-2 rounded-full bg-white/50 px-5 py-3 text-xs font-semibold text-[#168c43] shadow-sm lg:text-[13px]">
          <ShieldCheck className="size-[19px] fill-[#168c43] text-white" />
          Secure &amp; Trusted
        </div>
      </header>

      <aside className="hidden flex-col min-[1400px]:absolute min-[1400px]:top-[21.5%] min-[1400px]:left-[7.2%] min-[1400px]:flex">

        <h1 className="m-0 text-[clamp(42px,6.1vw,102px)] font-extrabold leading-[.98] tracking-[-.055em] text-[#082735]">
          Hamro <span className="text-[#20a45a]">Samuh</span>
        </h1>
        <h2 className="mt-2 mb-7 text-[clamp(24px,2.75vw,46px)] font-medium tracking-[-.04em] text-[#082735]">
          Together We Grow
        </h2>
        <div className="border-l-[6px] border-[#10b85a] pl-6">
          <p className="max-w-[620px] text-[clamp(16px,1.5vw,25px)] leading-[1.4] tracking-[-.025em] text-[#102c3b]">
            Join your community, manage savings,<br />and achieve more together.
          </p>
        </div>

        <div className="mt-10 flex gap-5 lg:gap-11">
          {features.map(({ icon: Icon, title, label }) => (
            <div key={label} className="flex h-[130px] w-[164px] flex-col items-center justify-center rounded-[23px] border border-[#b8f2d0] bg-white/75 text-center text-[#102536] shadow-[0_5px_8px_rgba(11,133,79,.18)] backdrop-blur-[2px]">
              <span className="grid size-[49px] place-items-center text-[#00aa46]">
                <Icon className="size-[37px]" strokeWidth={2.25} />
              </span>
              <b className="mt-2 text-[17px] leading-[1.2] tracking-[-.03em]">{title}</b>
            </div>
          ))}
        </div>
      </aside>

      <section
        className="relative z-10 my-auto w-full max-w-[430px] rounded-2xl border border-[#1d8045]/5 bg-white/98 px-5 py-6 text-center shadow-[0_18px_40px_rgba(31,73,49,.15)] sm:max-w-[500px] sm:px-9 sm:py-8 min-[1400px]:absolute min-[1400px]:top-[max(32px,calc((100svh-677px)/2))] min-[1400px]:right-[8.5%] min-[1400px]:h-[677px] min-[1400px]:w-[558px] min-[1400px]:max-w-none min-[1400px]:rounded-[34px] min-[1400px]:px-[38px] min-[1400px]:py-8"
        aria-label="Login form"
      >
        <div className="mb-4 min-[1400px]:mb-[18px]">
          <div className="flex items-center justify-center gap-2.5 sm:gap-3">
            <img src={hamroSamuhLogo} alt="Hamro Samuh" className="size-12 shrink-0 object-contain sm:size-[72px]" />
            <div className="text-left leading-none">
              <strong className="block text-base font-extrabold leading-tight text-[#078f42] sm:text-[29px]">HAMRO SAMUH</strong>
              <span className="mt-1 block text-[11px] leading-none text-[#009b47] sm:text-[19px]">Together We Grow</span>
            </div>
          </div>
          <div className="mx-auto mt-3 mb-4 h-[4px] w-[78px] rounded-full bg-gradient-to-r from-[#008e43] via-[#00a94e] to-[#6ee69b] sm:mt-4 sm:mb-5 sm:h-[5px] sm:w-[99px]" />
          <h1 className="mt-3 mb-1 text-[24px] font-bold leading-[1.2] text-[#17283a] sm:text-[29px]">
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
                    aria-pressed={showPassword}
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
            disabled={isSubmitting || mutation.isPending}
          >
           {mutation.isPending ? 'Signing in...' : 'Login'}
          </Button>
        </form>

        {mutation.error && (
            <p className="mb-3 text-sm text-[#b42318]" role="alert">
              {mutation.error.message}
            </p>
          )}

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
