import { getTranslations } from "next-intl/server";
import Reveal from "./Reveal";
import HeroRotatingHeading from "./HeroRotatingHeading";
import Image from "next/image";
export default async function HeroSection() {
  const t = await getTranslations("hero");
  return (
    <section className="container-page isolate overflow-hidden pt-10 lg:overflow-visible lg:pt-16">
      <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <Reveal>
          <div className="relative z-10">
            <p className="text-sm font-semibold uppercase tracking-wide text-brand-blue">
              {t("eyebrow")}
            </p>
            <h1 className="mt-3 text-4xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-5xl">
              {t("headingLine1")}
              <br />
              <span className="italic text-brand-blue">
                <HeroRotatingHeading />
              </span>
            </h1>
            <div className="mt-6 flex items-center gap-2 text-sm text-slate-600">
              <span className="font-semibold text-slate-900">
                {t("ratingValue")}
              </span>
              <span className="text-amber-400" aria-hidden>
                ★★★★★
              </span>
              <span className="text-slate-300">|</span>
              <span>{t("trustedBy")}</span>
            </div>
            <div className="mt-5 flex flex-col gap-2">
              <div className="flex items-center gap-3">
                <Image
                  src="/images/payments/klarna.svg"
                  alt="Klarna"
                  width={40}
                  height={28}
                  className="h-7 w-10 object-contain"
                />
                <p className="text-base font-medium text-slate-600">
                  {t("features.affirm")}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Image
                  src="https://feno.co/cdn/shop/files/vp-money-back.png?v=1751486518&width=800"
                  alt=""
                  width={28}
                  height={28}
                  className="h-7 w-7 object-contain"
                />
                <p className="text-base font-medium text-slate-600">
                  {t("features.moneyBack")}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Image
                  src="https://feno.co/cdn/shop/files/checkmark-icon.png?v=1716927505&width=800"
                  alt=""
                  width={28}
                  height={28}
                  className="h-7 w-7 object-contain"
                />
                <p className="text-base font-medium text-slate-600">
                  {t("features.hsa")}
                </p>
              </div>
            </div>
          </div>
        </Reveal>
        <Reveal delayMs={100}>
          <div className="relative z-[-1] flex aspect-[4/5] w-full items-center justify-center sm:aspect-[1536/864] lg:ml-[-8%] lg:w-[115%]">
            <Image
              src="/images/IMG_2207.png"
              alt={t("imageAlt")}
              width={1536}
              height={864}
              priority
              className="h-full w-full scale-105 object-contain sm:scale-110 lg:scale-[1.25]"
            />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
