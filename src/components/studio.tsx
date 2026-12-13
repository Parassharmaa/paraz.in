"use client";
import { ArrowLeft, ArrowRight, ArrowUpRight, Heart, Plus } from "lucide-react";
import Link from "next/link";
import { type ReactElement, useEffect, useState } from "react";
import type { RESUME_DATA } from "@/data/resume-data";
import { type Item, items, projectFor } from "./room/catalog";
import { ProjectPicker } from "./room/project-picker";
import { useTour } from "./room/tour";
import { Viewer } from "./room/viewer";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";

const clock = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Tokyo",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});
export function TokyoTime() {
  const [time, setTime] = useState("--:--:--");
  useEffect(() => {
    const update = () => setTime(clock.format(new Date()));
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="local">
      <span className="flag" aria-hidden="true" />
      Tokyo, Japan
      <span className="separator" />
      <time>{time} JST</time>
    </div>
  );
}

function ProjectDialog({
  feature,
  children,
}: {
  feature: { art: Item; project: (typeof RESUME_DATA.projects)[number] };
  children: ReactElement;
}) {
  const { project, art } = feature;
  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="project-detail">
        {art === "audio" ? (
          <div className="object audio">
            <span />
          </div>
        ) : art === "arm" || art === "computer" ? (
          <video
            controls
            playsInline
            muted
            preload="metadata"
            className="demo"
            src={
              art === "arm"
                ? "/images/so101-car-parking/partial-placement.mp4"
                : "/images/kumoba-demo.mp4"
            }
            poster={
              art === "arm"
                ? "/images/so101-car-parking/partial-placement.webp"
                : undefined
            }
            aria-label={
              art === "arm"
                ? "The simulated arm moves a car partly into a parking bay"
                : "An agent uses Kumoba to find the live view command in a browser"
            }
          />
        ) : null}
        <DialogTitle>
          {"link" in project ? (
            <a className="text-link" href={project.link.href}>
              {project.title}
            </a>
          ) : (
            project.title
          )}
        </DialogTitle>
        <DialogDescription>{project.description}</DialogDescription>
        <small>{project.techStack.join("  /  ")}</small>
        <div className="actions">
          {"link" in project && (
            <a
              href={project.link.href}
              target="_blank"
              rel="noreferrer"
              className="pill"
            >
              {art === "computer"
                ? "Visit Kumoba"
                : art === "books"
                  ? "View dataset"
                  : "View on GitHub"}{" "}
              <ArrowUpRight size={17} />
            </a>
          )}
          {art === "audio" && (
            <a
              className="more"
              href="https://huggingface.co/blazeofchi/Aural-One-E2B"
            >
              Model weights <ArrowUpRight size={16} />
            </a>
          )}
          {art === "computer" && (
            <a className="more" href="https://github.com/Parassharmaa/kumoba">
              Source code <ArrowUpRight size={16} />
            </a>
          )}
          {art === "arm" && (
            <Link className="more" href="/posts/so101-car-parking">
              Read the experiment
            </Link>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function Studio() {
  const [pets, setPets] = useState(0);
  return (
    <Viewer
      details={(item) => (
        <ProjectDialog feature={{ project: projectFor(item), art: item }}>
          <button
            type="button"
            className="detail-link"
            aria-label={`Open ${projectFor(item).title}`}
          >
            <span>{projectFor(item).title}</span>
            <ArrowRight />
          </button>
        </ProjectDialog>
      )}
    >
      <div
        className="room"
        role="img"
        aria-label="A miniature Tokyo studio with a computer, a synthesizer, a robot arm and a sleeping cat."
      />
      {(["computer", "arm", "audio"] as const)
        .map((art) => ({
          art,
          title: projectFor(art).title,
          project: projectFor(art),
        }))
        .map((feature) => (
          <ProjectDialog key={feature.title} feature={feature}>
            <button
              type="button"
              className={`spot ${feature.art}`}
              aria-label={`Explore ${feature.title}`}
            >
              <Plus size={16} strokeWidth={2.6} />
              <span>{feature.title}</span>
            </button>
          </ProjectDialog>
        ))}
      <button
        type="button"
        className="cat"
        aria-label="Pet the cat"
        onClick={() => setPets((v) => v + 1)}
      >
        {pets > 0 && <Heart key={pets} size={24} fill="currentColor" />}
      </button>
    </Viewer>
  );
}

export function Projects() {
  const { item, setItem } = useTour();
  const project = projectFor(item);
  function step(offset: number) {
    setItem(
      items[(items.indexOf(item) + offset + items.length) % items.length],
    );
  }
  return (
    <section className="collection project-stop" id="projects" tabIndex={-1}>
      <div className="copy">
        <div className="collection-title">
          <h2>Projects</h2>
          <span className="caption">
            {items.indexOf(item) + 1} / {items.length}
          </span>
        </div>
        <ProjectPicker value={item} onChoose={setItem} />
        <div className="story-focus" aria-live="polite">
          <p>{project.description}</p>
          {"link" in project && (
            <a href={project.link.href} className="project-source text-link">
              {item === "computer"
                ? "Kumoba"
                : item === "books"
                  ? "Dataset"
                  : "Source code"}{" "}
              <ArrowUpRight size={15} />
            </a>
          )}
          <small>{project.techStack.join(" / ")}</small>
        </div>
        <div className="project-buttons">
          <ProjectDialog feature={{ art: item, project }}>
            <button className="pill" type="button">
              {item === "arm" || item === "computer"
                ? "Watch demo"
                : "Project details"}{" "}
              <ArrowUpRight size={17} />
            </button>
          </ProjectDialog>
          <div className="pager">
            <button
              type="button"
              aria-label="Previous project"
              onClick={() => step(-1)}
            >
              <ArrowLeft />
            </button>
            <button
              type="button"
              aria-label="Next project"
              onClick={() => step(1)}
            >
              <ArrowRight />
            </button>
          </div>
        </div>
      </div>
      <div className="print-list">
        {items.map((i) => (
          <article key={i}>
            <h3>{projectFor(i).title}</h3>
            <p>{projectFor(i).description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
