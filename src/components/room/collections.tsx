"use client";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  ChevronRight,
  FileText,
  Layers3,
  Radio,
  Waves,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { RESUME_DATA } from "@/data/resume-data";
import { Display } from "./display";
import { artwork, issueDate, type Story } from "./editions";
import { useTour } from "./tour";

function revealModel(id: string) {
  if (matchMedia("(max-width:740px)").matches) {
    const target = document.getElementById(id);
    if (
      target.getBoundingClientRect().top <
      parseFloat(getComputedStyle(target).scrollMarginTop) - 24
    )
      target.scrollIntoView({ block: "start" });
  }
}
function Pager({
  at,
  count,
  select,
  name,
}: {
  at: number;
  count: number;
  select: (index: number) => void;
  name: string;
}) {
  return (
    <div className="pager">
      <button
        type="button"
        aria-label={`Previous ${name}`}
        onClick={() => select((at + count - 1) % count)}
      >
        <ArrowLeft />
      </button>
      <span>
        {String(at + 1).padStart(2, "0")} / {count}
      </span>
      <button
        type="button"
        aria-label={`Next ${name}`}
        onClick={() => select((at + 1) % count)}
      >
        <ArrowRight />
      </button>
    </div>
  );
}
export function Volume({ story }: { story: Story }) {
  return (
    <Display
      view={{ kind: "volume", story }}
      label={`Illustrated cover for ${story.title}`}
    >
      <div className="paper-cover" style={artwork(story.slug)} />
    </Display>
  );
}

export function Bookshelf({
  stories,
  archive = false,
}: {
  stories: Story[];
  archive?: boolean;
}) {
  const [at, select] = useState(0);
  useEffect(() => {
    const slug = new URLSearchParams(location.search).get("book");
    const i = stories.findIndex((s) => s.slug === slug);
    if (i !== -1) select(i);
  }, [stories]);
  function browse(i: number) {
    if (archive) revealModel("writing");
    select(i);
    const url = new URL(location.href);
    url.searchParams.set("book", stories[i].slug);
    url.hash = "writing";
    history.replaceState(null, "", url);
  }
  const story = stories[at];
  const setBook = useTour()?.setBook;
  useEffect(() => {
    setBook?.(story);
  }, [story, setBook]);
  if (!story) return null;
  return (
    <section className="collection books" id="writing" tabIndex={-1}>
      <div className="copy">
        <div className="collection-title">
          {archive ? <h1>Writing</h1> : <h2>Writing</h2>}
          {archive ? (
            <a href="/feed.xml" className="more">
              RSS <Radio size={16} />
            </a>
          ) : (
            <Link href="/posts" className="more">
              All posts <ArrowRight size={17} />
            </Link>
          )}
        </div>
        <div className="story-focus" aria-live="polite">
          <time dateTime={story.date}>{issueDate(story.date)}</time>
          <h3>
            <Link href={`/posts/${story.slug}`}>{story.title}</Link>
          </h3>
          <p>{story.description}</p>
          <Link href={`/posts/${story.slug}`} className="pill">
            <BookOpen size={17} /> Read post
          </Link>
        </div>
        <fieldset className="book-strip" aria-label="Choose a book">
          {stories.map((s, i) => (
            <button
              type="button"
              key={s.slug}
              style={artwork(s.slug)}
              aria-pressed={at === i}
              aria-label={s.title}
              title={s.title}
              onClick={() => browse(i)}
            />
          ))}
        </fieldset>
      </div>
      <div className="visual">
        {archive && <Volume story={story} />}
        <Pager at={at} count={stories.length} select={browse} name="book" />
      </div>
    </section>
  );
}
const studies = [
  { kind: "valley", Icon: Layers3, caption: "Illustration of a watershed" },
  { kind: "gate", Icon: Radio, caption: "Illustration of an audio signal" },
  { kind: "pulse", Icon: Waves, caption: "Pendulums with different periods" },
] as const;
export function Research() {
  const [at, select] = useState(0);
  const study = studies[at];
  const { setPaper } = useTour();
  useEffect(() => setPaper(at), [at, setPaper]);
  return (
    <section className="collection studies" id="research" tabIndex={-1}>
      <div className="copy">
        <div className="collection-title">
          <h2>Research</h2>
          <a className="more" href={RESUME_DATA.contact.social[3].url}>
            Google Scholar <ArrowUpRight size={16} />
          </a>
        </div>
        {RESUME_DATA.research.map((p, i) => {
          const Icon = studies[i].Icon;
          return (
            <div className="choice" key={p.title}>
              <button
                type="button"
                aria-expanded={i === at}
                onClick={() => {
                  select(i);
                  revealModel("research");
                }}
              >
                <Icon />
                <strong>{p.title}</strong>
                <ChevronRight />
              </button>
              <div hidden={i !== at}>
                <p>{p.description}</p>
                <div className="actions">
                  <a className="more" href={p.links.paper}>
                    <FileText size={16} />
                    Paper <ArrowUpRight size={16} />
                  </a>
                  <a className="more" href={p.links.code}>
                    Code <ArrowUpRight size={16} />
                  </a>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <div className="visual">
        <span className="caption">{study.caption}</span>
      </div>
    </section>
  );
}

export function Experience() {
  const [at, select] = useState(0);
  const work = RESUME_DATA.work;
  const { setRole } = useTour();
  useEffect(() => setRole(at), [at, setRole]);
  return (
    <section className="collection history" id="experience" tabIndex={-1}>
      <div className="copy">
        <div className="collection-title">
          <h2>Experience</h2>
          <a className="more" href="#about">
            About me <ArrowRight size={16} />
          </a>
        </div>
        {work.map((job, i) => (
          <div className="choice" key={job.company}>
            <button
              type="button"
              onClick={() => {
                select(i);
                revealModel("experience");
              }}
              aria-expanded={i === at}
            >
              <span>{job.start}</span>
              <strong>{job.company}</strong>
              <ChevronRight />
            </button>
            <div hidden={i !== at}>
              <h3>
                {job.title} · {job.period}
              </h3>
              <p>{job.description}</p>
              {job.company === "Kidaura" && (
                <a
                  className="more patent"
                  href="https://birac.nic.in/webcontent/start_up_compendium_2023.pdf#page=74"
                >
                  ScreenPlay application 202021026125 <ArrowUpRight size={16} />
                </a>
              )}
              {job.link && (
                <a className="more" href={job.link}>
                  {i === 2 ? "Fellow profile" : job.company}{" "}
                  <ArrowUpRight size={16} />
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
      <div className="visual">
        <Pager at={at} count={work.length} name="role" select={select} />
      </div>
    </section>
  );
}
