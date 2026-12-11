import { Link } from 'react-router-dom'
import {
  Ticket,
  CalendarDays,
  ShieldCheck,
  Zap,
  Users,
  Heart,
  ArrowRight,
  Music2,
  Sparkles,
} from 'lucide-react'

const features = [
  {
    icon: CalendarDays,
    title: 'Discover Events',
    description:
      'Explore upcoming events, concerts, workshops, and experiences in one place.',
  },
  {
    icon: Ticket,
    title: 'Easy Booking',
    description:
      'Book your tickets with a simple and convenient booking experience.',
  },
  {
    icon: ShieldCheck,
    title: 'Reliable Experience',
    description:
      'Enjoy a straightforward booking process with secure account authentication.',
  },
  {
    icon: Zap,
    title: 'Quick and Simple',
    description:
      'Search, filter, and find events without unnecessary complications.',
  },
]

const sectionLabel =
  'mb-[18px] inline-block rounded-full bg-sun px-3.5 py-[7px] text-xs font-bold tracking-widest text-ink'

export default function About() {
  return (
    <main className="min-h-screen overflow-x-hidden bg-canvas text-ink">
      {/* HERO */}
      <section className="relative grid items-center gap-12 bg-[radial-gradient(circle_at_1px_1px,#c9d0e6_1.2px,transparent_1.6px)] bg-[length:26px_26px] px-5 pb-16 pt-11 sm:px-[6vw] sm:pb-24 sm:pt-20 lg:min-h-[620px] lg:grid-cols-[1.05fr_0.95fr]">
        <div className="max-w-[640px]">
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white py-2 pl-3 pr-4 text-[13px] font-semibold text-brand-700">
            <Sparkles size={16} className="text-brand-600" />
            ABOUT EVENTLY
          </span>

          <h1 className="mb-[22px] mt-[26px] text-[clamp(46px,6.6vw,92px)] font-bold leading-[0.94] tracking-[-0.045em] text-ink">
            Every Event Has a Story.
            <span className="block text-brand-600"> Be Part of It.</span>
          </h1>

          <p className="max-w-[46ch] text-base leading-[1.65] text-[#50567a] sm:text-lg">
            Evently makes discovering and booking events easier. From exciting
            concerts to memorable experiences, find events that bring people
            together.
          </p>

          <Link
            to="/"
            className="group mt-[30px] inline-flex items-center gap-3.5 rounded-full bg-ink py-2.5 pl-7 pr-2.5 text-base font-semibold text-white no-underline transition hover:bg-brand-600"
          >
            Explore Events
            <ArrowRight
              size={18}
              className="box-content rounded-full bg-sun p-2.5 text-ink transition-transform group-hover:translate-x-[3px]"
            />
          </Link>
        </div>

        {/* Ticket visual */}
        <div className="relative grid min-h-[360px] place-items-center lg:min-h-[420px]">
          <div className="absolute h-[240px] w-[240px] translate-x-10 -translate-y-5 rounded-full bg-sun sm:h-[340px] sm:w-[340px]" />

          <div className="relative flex w-[min(420px,100%)] -rotate-3 flex-col items-start rounded-[28px] bg-white px-6 pb-6 pt-7 shadow-[0_30px_60px_-18px_rgba(27,39,166,0.45),0_10px_20px_-10px_rgba(15,18,38,0.25)] sm:-rotate-[5deg] sm:px-8 sm:pb-7 sm:pt-[34px]">
            <div className="mb-[26px] grid h-[84px] w-[84px] rotate-6 place-items-center rounded-3xl bg-brand-600 text-white shadow-[0_14px_26px_-10px_rgba(43,58,240,0.7)]">
              <Ticket size={48} />
            </div>

            <span className="text-xs font-bold tracking-[0.14em] text-brand-600">
              YOUR NEXT EXPERIENCE
            </span>

            <h2 className="mt-2 text-[42px] font-bold leading-[0.95] tracking-[-0.04em] sm:text-[54px]">
              Starts Here.
            </h2>

            {/* perforated tear-line with punched notches */}
            <div className="relative -mx-6 mt-7 flex w-[calc(100%+48px)] gap-3 border-t-2 border-dashed border-line px-6 pt-6 before:absolute before:-left-[13px] before:-top-[13px] before:h-6 before:w-6 before:rounded-full before:bg-canvas after:absolute after:-right-[13px] after:-top-[13px] after:h-6 after:w-6 after:rounded-full after:bg-canvas sm:-mx-8 sm:w-[calc(100%+64px)] sm:px-8">
              <Music2
                size={24}
                className="box-content rounded-[14px] bg-brand-50 p-2.5 text-brand-700"
              />
              <Users
                size={24}
                className="box-content rounded-[14px] bg-[#e6f7ef] p-2.5 text-[#0b7a50]"
              />
              <Heart
                size={24}
                className="box-content rounded-[14px] bg-[#fff3c4] p-2.5 text-[#b45309]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* WHO WE ARE */}
      <section className="mx-auto max-w-[880px] px-5 pb-12 pt-16 text-center sm:px-6 sm:pb-[72px] sm:pt-[88px]">
        <div className={sectionLabel}>WHO WE ARE</div>
        <h2 className="text-[clamp(34px,5vw,58px)] font-bold leading-none tracking-[-0.04em]">
          Making Event Discovery Simple
        </h2>
        <p className="mx-auto mt-[22px] max-w-[62ch] text-base leading-[1.7] text-[#50567a] sm:text-lg">
          Evently is an event ticket booking platform created to connect people
          with experiences they love. Our platform allows users to browse
          upcoming events, search by category, and book tickets conveniently.
          We aim to make the journey from discovering an event to securing a
          ticket simple and accessible.
        </p>
      </section>

      {/* MISSION / VISION */}
      <section className="mx-auto grid max-w-[1240px] gap-6 px-4 sm:px-7 md:grid-cols-2">
        <div className="relative overflow-hidden rounded-[28px] border border-brand-600 bg-brand-600 p-[26px] py-8 text-white sm:rounded-[32px] sm:p-11">
          <div className="absolute -bottom-[100px] -right-[60px] h-60 w-60 rounded-full bg-sun" />
          <div className="relative mb-[30px] grid h-14 w-14 place-items-center rounded-[18px] bg-white text-brand-600">
            <Heart size={25} />
          </div>
          <h3 className="relative mb-3 text-[32px] font-bold tracking-[-0.03em]">
            Our Mission
          </h3>
          <p className="relative max-w-[40ch] text-lg leading-[1.65] text-brand-100">
            To make event discovery and ticket booking accessible, convenient,
            and enjoyable for everyone.
          </p>
        </div>

        <div className="relative overflow-hidden rounded-[28px] border border-line bg-white p-[26px] py-8 sm:rounded-[32px] sm:p-11">
          <div className="relative mb-[30px] grid h-14 w-14 place-items-center rounded-[18px] bg-sun text-ink">
            <Sparkles size={25} />
          </div>
          <h3 className="relative mb-3 text-[32px] font-bold tracking-[-0.03em]">
            Our Vision
          </h3>
          <p className="relative max-w-[40ch] text-lg leading-[1.65] text-[#50567a]">
            To create a seamless platform where people can discover
            experiences, make memories, and stay connected through events.
          </p>
        </div>
      </section>

      {/* FEATURES */}
      <section className="mx-auto max-w-[1240px] px-4 py-[72px] sm:px-7 sm:py-[104px]">
        <div className={sectionLabel}>WHAT WE OFFER</div>
        <h2 className="text-[clamp(34px,5vw,58px)] font-bold leading-none tracking-[-0.04em]">
          Everything You Need for Your Next Event
        </h2>
        <p className="mt-[18px] max-w-[52ch] text-lg leading-[1.6] text-[#50567a]">
          A simple platform designed to make your event booking experience
          better.
        </p>

        <div className="mt-[52px] grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => {
            const Icon = feature.icon

            return (
              <article
                key={feature.title}
                className="group flex flex-col rounded-[26px] border border-line bg-white p-7 transition hover:border-brand-300 hover:shadow-[0_24px_50px_-24px_rgba(43,58,240,0.4)]"
              >
                <div className="mb-9 grid h-[52px] w-[52px] place-items-center rounded-2xl bg-brand-50 text-brand-600 transition group-hover:bg-brand-600 group-hover:text-white sm:mb-14">
                  <Icon size={25} />
                </div>
                <h3 className="mb-2 text-[22px] font-bold tracking-[-0.02em]">
                  {feature.title}
                </h3>
                <p className="text-[15px] leading-[1.6] text-[#5d6385]">
                  {feature.description}
                </p>
              </article>
            )
          })}
        </div>
      </section>

      {/* CTA */}
      <section className="relative mx-4 mb-14 max-w-[1240px] overflow-hidden rounded-[28px] bg-brand-600 px-[26px] pb-[130px] pt-11 text-white before:absolute before:inset-0 before:bg-[radial-gradient(circle,rgba(255,255,255,0.22)_1.4px,transparent_2px)] before:bg-[length:22px_22px] before:[mask-image:linear-gradient(110deg,transparent_35%,#000)] after:absolute after:-bottom-[110px] after:-right-[60px] after:h-[300px] after:w-[300px] after:rounded-full after:bg-sun sm:mx-7 sm:mb-20 sm:rounded-[36px] sm:px-14 sm:py-[72px] min-[1296px]:mx-auto">
        <span className="relative z-10 inline-block rounded-full bg-white px-3.5 py-[7px] text-xs font-bold tracking-widest text-brand-700">
          YOUR NEXT EXPERIENCE AWAITS
        </span>
        <h2 className="relative z-10 mb-3 mt-5 max-w-[16ch] text-[clamp(34px,5vw,58px)] font-bold leading-[0.98] tracking-[-0.04em]">
          Ready to Find Your Next Event?
        </h2>
        <p className="relative z-10 text-lg text-[#d6dbff]">
          Discover exciting events and book your tickets with Evently.
        </p>
        <Link
          to="/"
          className="relative z-10 mt-[30px] inline-flex items-center gap-2.5 rounded-full bg-white px-7 py-[17px] text-[15px] font-bold text-ink no-underline transition hover:bg-sun"
        >
          Discover Events <ArrowRight size={18} />
        </Link>
      </section>
    </main>
  )
}