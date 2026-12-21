import { Link } from "react-router";
import { ChevronRight, House } from "lucide-react";
import notFoundBackground from "@/assets/notfound.webp";
import Text from "@/components/text";

function NotFound() {
  return (
    <main
      className="relative isolate flex min-h-svh w-full items-center justify-center overflow-hidden  bg-cover bg-center bg-no-repeat px-5 py-12  sm:px-8 lg:px-12"
      style={{ backgroundImage: `url(${notFoundBackground})` }}
    >
      <section className="relative z-10 mx-auto w-full max-w-[560px] rounded-[2rem] bg-white/75 px-6 py-10 text-center  backdrop-blur-sm sm:px-12 sm:py-14">
        <div className="mb-4 flex items-center justify-center gap-3">
          <span aria-hidden="true" className="h-1 w-6 rotate-[25deg] rounded-full" />
          <Text
            size="xl"
            weight="bold"
            className="rounded-full bg-brand-gradient px-6 py-1.5 tracking-wide text-white"
          >
            404
          </Text>
          <span
            aria-hidden="true"
            className="h-1 w-6 -rotate-[25deg] rounded-full bg-brand-light-accent"
          />
        </div>

        <Text
          size="3xl"
          weight="bold"
          className="mb-4 whitespace-nowrap text-[clamp(2.5rem,8vw,5.5rem)] leading-[1.05] tracking-[-0.055em]"
        >
          Page not <span className="text-brand-accent">found</span>
        </Text>
        <Text
          size="lg"
          className="mx-auto mb-8 max-w-[480px] leading-relaxed text-not-found-muted sm:text-xl"
        >
          Oops! The page you’re looking for doesn’t exist or may have been moved.
        </Text>
        <Link
          to="/"
          className=" mt-2 inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full bg-green-500 px-8 py-3 font-semibold text-white no-underline shadow-md transition hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-focus"
        >
          <House size={18} fill="currentColor" />
          <Text size="base" weight="semibold" className="text-white">
            Go back home
          </Text>
          <ChevronRight size={18} className="ml-1" />
        </Link>
      </section>
    </main>
  );
}

export default NotFound;
