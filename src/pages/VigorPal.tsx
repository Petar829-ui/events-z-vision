import { Helmet } from "react-helmet-async";

const VigorPal = () => {
  return (
    <div
      className="notranslate min-h-screen bg-[#075994] text-white"
      translate="no"
    >
      <Helmet>
        <title>VigorPal | Events Z Vision</title>
        <meta
          name="description"
          content="VigorPal is a fitness and nutrition application developed and operated by EVENTS Z VISION OOD."
        />
      </Helmet>

      <section className="px-4 pb-16 pt-32 sm:px-6 sm:pb-20 sm:pt-36 lg:px-8 lg:pb-24 lg:pt-40">
        <div className="mx-auto max-w-5xl">
          <p className="mb-4 font-inter text-sm font-semibold uppercase tracking-[0.18em] text-[#c1ff72] sm:text-base">
            A digital product by EVENTS Z VISION OOD
          </p>

          <h1 className="font-poppins text-5xl font-bold leading-tight sm:text-6xl md:text-7xl">
            VigorPal
          </h1>

          <p className="mt-8 max-w-3xl font-inter text-lg leading-relaxed text-white/90 sm:text-xl md:text-2xl">
            VigorPal is a fitness and nutrition application developed and
            operated by EVENTS Z VISION OOD. It combines workout planning,
            nutrition tracking and AI-powered tools designed to support users in
            working toward their individual fitness goals.
          </p>

          <div className="mt-12 rounded-2xl bg-white p-6 text-gray-900 shadow-xl sm:p-8 md:p-10">
            <h2 className="font-poppins text-2xl font-semibold text-[#075994] sm:text-3xl">
              Company and product
            </h2>

            <p className="mt-5 max-w-3xl font-inter text-base leading-relaxed text-gray-700 sm:text-lg">
              EVENTS Z VISION OOD is the company responsible for the development
              and operation of VigorPal.
            </p>

            <dl className="mt-8 grid gap-6 border-y border-gray-200 py-8 font-inter sm:grid-cols-2">
              <div>
                <dt className="text-sm font-semibold uppercase tracking-wider text-gray-500">
                  Company
                </dt>
                <dd className="mt-2 text-lg font-semibold text-gray-900">
                  EVENTS Z VISION OOD
                </dd>
              </div>

              <div>
                <dt className="text-sm font-semibold uppercase tracking-wider text-gray-500">
                  Product
                </dt>
                <dd className="mt-2 text-lg font-semibold text-gray-900">
                  VigorPal
                </dd>
              </div>

              <div className="sm:col-span-2">
                <dt className="text-sm font-semibold uppercase tracking-wider text-gray-500">
                  Official product website
                </dt>
                <dd className="mt-2 break-words text-lg">
                  <a
                    href="https://getvigorpal.com"
                    className="font-semibold text-[#075994] underline decoration-[#c1ff72] decoration-2 underline-offset-4 hover:text-[#1f6da8]"
                  >
                    https://getvigorpal.com
                  </a>
                </dd>
              </div>
            </dl>

            <a
              href="https://www.getvigorpal.com/download"
              className="mt-8 inline-flex w-full items-center justify-center rounded-lg bg-[#c1ff72] px-6 py-3 font-poppins text-base font-semibold text-[#075994] transition-colors hover:bg-[#2f492f] hover:text-[#c1ff72] sm:w-auto sm:px-8 sm:py-4 sm:text-lg"
            >
              Visit VigorPal
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};

export default VigorPal;
