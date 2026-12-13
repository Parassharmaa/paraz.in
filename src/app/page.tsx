import { ArrowDown, ArrowUp, ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { CommandMenu } from "@/components/command-menu";
import { Bookshelf, Experience, Research } from "@/components/room/collections";
import { Tour } from "@/components/room/tour";
import { Projects, Studio, TokyoTime } from "@/components/studio";
import { Toolbox } from "@/components/toolbox";
import { articles, stories } from "@/components/writing";
import { RESUME_DATA } from "@/data/resume-data";

export const metadata: Metadata = {
  title: { absolute: `${RESUME_DATA.name} | ${RESUME_DATA.about}` },
  description: RESUME_DATA.summary,
  alternates: { canonical: "/" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${RESUME_DATA.personalWebsiteUrl}/#website`,
      url: RESUME_DATA.personalWebsiteUrl,
      name: RESUME_DATA.name,
      description: RESUME_DATA.summary,
      inLanguage: "en",
    },
    {
      "@type": "Person",
      "@id": `${RESUME_DATA.personalWebsiteUrl}/#person`,
      name: RESUME_DATA.name,
      url: RESUME_DATA.personalWebsiteUrl,
      description: RESUME_DATA.summary,
      jobTitle: "Senior Software Engineer and Technical Lead",
      worksFor: { "@type": "Organization", name: "Autify" },
      address: {
        "@type": "PostalAddress",
        addressLocality: "Tokyo",
        addressCountry: "JP",
      },
      sameAs: RESUME_DATA.contact.social.map((s) => s.url),
    },
  ],
};

export default function Page() {
  const { contact, education } = RESUME_DATA;
  const email = `mailto:${contact.email}`;
  return (
    <main className="shell home">
      <script
        type="application/ld+json"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: static JSON-LD
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <Tour>
        <div className="stage">
          <Studio />
        </div>
        <section className="intro">
          <div className="hello">
            <TokyoTime />
            <h1>
              Paras Sharma<span>.</span>
            </h1>
            <p className="role">
              Senior software engineer &amp; tech lead at{" "}
              <a href="https://autify.com">Autify</a>.
            </p>
            <p className="bio">
              Our team works on Genesis and Aximo to help people test web and
              mobile apps. I also contribute to{" "}
              <a className="text-link" href="https://kumoba.dev/">
                Kumoba
              </a>
              , a sandbox for AI agents.
            </p>
            <div className="actions print:hidden">
              <a href={email} className="pill">
                Get in touch <ArrowUpRight size={19} />
              </a>
              {contact.social.slice(0, 3).map((s) => (
                <a
                  key={s.name}
                  href={s.url}
                  className="social"
                  aria-label={s.name}
                  title={s.name}
                  target="_blank"
                  rel="noreferrer"
                >
                  <s.icon width={21} height={21} />
                </a>
              ))}
            </div>
            <p className="hidden print:block">{contact.email} · paraz.in</p>
          </div>
          <a className="scroll-cue" href="#writing">
            <ArrowDown size={17} /> Scroll to explore
          </a>
        </section>
        <Bookshelf stories={stories} />
        <Research />
        <Experience />
        <Projects />
        <section id="about" className="collection profile" tabIndex={-1}>
          <div className="copy">
            <div className="collection-title">
              <h2>About me</h2>
              <Image
                src="/paraz.png"
                width={64}
                height={64}
                alt="Paras Sharma"
              />
            </div>
            <p>
              I’ve worked with teams in India and Japan for over seven years. At{" "}
              <a className="text-link" href="https://kidaura.in/">
                Kidaura
              </a>
              , I worked with clinicians on tools for families. In Tokyo, I work
              on software testing and explore speech models and robotics.
            </p>
            <article id="education">
              <h3>Education</h3>
              {education.map((e) => (
                <p key={e.school}>
                  {e.school}, {e.end}
                  <br />
                  {e.degree}
                </p>
              ))}
              <p>
                In 2026, I took a Physical AI course at the University of
                Tokyo’s Matsuo-Iwasawa Lab.
              </p>
            </article>
            <Toolbox />
          </div>
        </section>
        <a href="#top" className="studio-return print:hidden">
          <ArrowUp size={16} /> Back to studio
        </a>
        <footer id="contact" className="collection print:hidden" tabIndex={-1}>
          <div className="copy">
            <div className="collection-title">
              <h2>Get in touch</h2>
            </div>
            <a className="address" href={email}>
              {contact.email} <ArrowUpRight />
            </a>
            <div className="actions">
              {contact.social.map((s) => (
                <a className="more" key={s.name} href={s.url}>
                  {s.name}
                </a>
              ))}
              <a className="more" href="/feed.xml">
                RSS
              </a>
              <CommandMenu
                links={[
                  ...contact.social.map((s) => ({ url: s.url, title: s.name })),
                  ...articles.map((p) => ({
                    url: `/posts/${p.slug}`,
                    title: p.title,
                  })),
                ]}
              />
            </div>
          </div>
        </footer>
      </Tour>
    </main>
  );
}
