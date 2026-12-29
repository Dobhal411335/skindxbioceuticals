import type { Metadata } from "next";
import { DoctorRegisterForm } from "@/components/doctors/doctor-register-form";

export const metadata: Metadata = {
  title: "Register With Us | Experience Trusted",
  description:
    "Your Expertise. Our Network. Better Healthcare. Connect with patients, streamline appointments, and expand your professional reach through our healthcare network.",
};

export default function DoctorRegisterPage() {
  return (
    <main className="min-h-screen bg-[#f8f5ee] text-[#172d35]">
      <section className="relative flex min-h-[700px] items-end overflow-hidden bg-[#102832] px-6 py-20 text-white sm:px-10 md:px-16 lg:px-[10%] lg:py-28">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-75 transition duration-700 hover:scale-105"
          style={{ backgroundImage: "url(/person/Doctor_Register_Banner.webp)" }}
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(7,30,39,.95),rgba(7,30,39,.67)_52%,rgba(7,30,39,.16))]" />
        <div className="relative max-w-3xl">
          <p className="inline-flex items-center gap-3 border-b border-[#d68b64] pb-2 font-ui text-[12px] font-bold uppercase tracking-[.2em] text-[#d68b64]">
            <span className="h-px w-8 bg-current" />
            Setting the Benchmark for Service Excellence in Healthcare.
          </p>
          <h1 className="mt-6 max-w-3xl text-5xl font-medium leading-[.93] tracking-[-.05em] sm:text-7xl lg:text-[clamp(3.25rem,5.5vw,5.75rem)]">
            Register With Us &amp; Grow Your Medical Practice
          </h1>
          <p className="mt-8 max-w-2xl text-lg leading-7 text-white/90">
            Register with us today to access priority appointment scheduling, advance
            patient case-history coordination, and dedicated specialist support. Become a
            part of our growing healthcare network and help us deliver accessible,
            coordinated, and patient-focused medical services.
          </p>
        </div>
      </section>

      <section className="px-4 py-14 sm:px-8 lg:px-12">
        <div className="mx-auto mb-10 max-w-3xl text-center">
          <p className="inline-flex items-center gap-3 border-b border-[#bd6d4b] pb-2 font-ui text-[12px] font-bold uppercase tracking-[.2em] text-[#bd6d4b]">
            <span className="h-px w-8 bg-current" />
            Join Our Network of Healthcare Professionals
          </p>
          <h2 className="mt-4 text-2xl font-semibold tracking-tight text-[#172d35] sm:text-5xl">
            Your Expertise. Our Network. Better Healthcare.
          </h2>
          <p className="mt-2.5 text-sm leading-6 text-[#5f6e76] sm:text-base">
            Connect with patients, streamline appointments, and expand your professional
            reach through our healthcare network.
          </p>
        </div>
        <DoctorRegisterForm />
      </section>
    </main>
  );
}
