import { ContactForm } from "@/components/forms/contact-form";
import { CopyEmailPill } from "@/components/ui/copy-email-pill";
import { Reveal } from "@/components/ui/reveal";
import { portfolio } from "@/data/portfolio";

export function Contact() {
  const { personal, contact } = portfolio;

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="relative overflow-clip bg-maroon text-gold"
    >
      <div className="section-pad section-y">
        <div className="grid gap-y-10 lg:grid-cols-12 lg:gap-x-10">
          {/* invitation */}
          <Reveal className="flex flex-col items-start lg:col-span-5">
            <p className="eyebrow flex items-center gap-3 text-gold/60">
              <span aria-hidden className="h-px w-8 bg-gold/30" />
              07 — Contact
            </p>
            <h2
              id="contact-heading"
              className="display mt-5 text-[clamp(2.9rem,5.2vw,5.6rem)] text-gold-bright"
            >
              Let&apos;s Create
              <br />
              Something
            </h2>
            <p className="mt-7 max-w-[46ch] text-[15px] leading-[1.85] text-copy/90">
              {contact.text}
            </p>

            <CopyEmailPill email={personal.email} />
          </Reveal>

          {/* form */}
          <Reveal className="lg:col-span-7" delay={0.1}>
            <ContactForm />
          </Reveal>
        </div>
      </div>
    </section>
  );
}

