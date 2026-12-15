"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Loader2, Save } from "lucide-react";
import { saveProjectAction } from "@/app/admin/actions";
import { FormNotice } from "@/components/admin/admin-ui";
import { Button } from "@/components/ui/button";

export type ProjectFormValues = {
  id: string;
  title: string;
  slug: string;
  category: string;
  summary: string;
  overview: string;
  problem: string;
  solution: string;
  features: string[];
  technologies: string[];
  process: { title: string; description: string }[];
  liveUrl: string | null;
  githubUrl: string | null;
  year: number;
  featured: boolean;
  isConcept: boolean;
  status: string;
  accent: string;
  sortOrder: number;
};

const categories = [
  "web",
  "e-commerce",
  "saas",
  "mobile",
  "landing",
  "redesign",
];

const accents = ["indigo", "amber", "stone", "emerald", "glacier", "violet"];

function toLines(values: string[]): string {
  return values.join("\n");
}

function processToText(values: { title: string; description: string }[]): string {
  return values.map((step) => `${step.title} | ${step.description}`).join("\n");
}

export function ProjectForm({
  project,
}: {
  project?: ProjectFormValues;
}) {
  const [state, action, pending] = useActionState(saveProjectAction, null);

  return (
    <form action={action} className="space-y-5">
      {project?.id && <input type="hidden" name="id" value={project.id} />}

      <div className="rounded-2xl border border-border bg-card/40 p-5 sm:p-6">
        <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-primary">
          01 — Basics
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="project-title" className="field-label">
              Title
            </label>
            <input
              id="project-title"
              name="title"
              className="field-input"
              defaultValue={project?.title ?? ""}
              required
              maxLength={120}
            />
          </div>
          <div>
            <label htmlFor="project-slug" className="field-label">
              Slug{" "}
              <span className="font-normal text-muted-foreground">
                (auto if blank)
              </span>
            </label>
            <input
              id="project-slug"
              name="slug"
              className="field-input"
              defaultValue={project?.slug ?? ""}
              maxLength={90}
              placeholder="aster-vale"
            />
          </div>
          <div>
            <label htmlFor="project-category" className="field-label">
              Category
            </label>
            <select
              id="project-category"
              name="category"
              className="field-input"
              defaultValue={project?.category ?? "web"}
            >
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="project-year" className="field-label">
              Year
            </label>
            <input
              id="project-year"
              name="year"
              type="number"
              min={2000}
              max={2100}
              className="field-input"
              defaultValue={project?.year ?? new Date().getFullYear()}
              required
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="project-summary" className="field-label">
              Summary
            </label>
            <textarea
              id="project-summary"
              name="summary"
              className="field-input min-h-[80px] resize-y"
              defaultValue={project?.summary ?? ""}
              required
              minLength={10}
              maxLength={300}
            />
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card/40 p-5 sm:p-6">
        <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-primary">
          02 — Case study
        </p>
        <div className="mt-4 space-y-4">
          <div>
            <label htmlFor="project-overview" className="field-label">
              Overview
            </label>
            <textarea
              id="project-overview"
              name="overview"
              className="field-input min-h-[100px] resize-y"
              defaultValue={project?.overview ?? ""}
              required
              minLength={20}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="project-problem" className="field-label">
                Problem
              </label>
              <textarea
                id="project-problem"
                name="problem"
                className="field-input min-h-[120px] resize-y"
                defaultValue={project?.problem ?? ""}
                required
                minLength={20}
              />
            </div>
            <div>
              <label htmlFor="project-solution" className="field-label">
                Response / solution
              </label>
              <textarea
                id="project-solution"
                name="solution"
                className="field-input min-h-[120px] resize-y"
                defaultValue={project?.solution ?? ""}
                required
                minLength={20}
              />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="project-features" className="field-label">
                Features{" "}
                <span className="font-normal text-muted-foreground">
                  (one per line)
                </span>
              </label>
              <textarea
                id="project-features"
                name="features"
                className="field-input min-h-[130px] resize-y font-mono text-[12px]"
                defaultValue={project ? toLines(project.features) : ""}
              />
            </div>
            <div>
              <label htmlFor="project-technologies" className="field-label">
                Technologies{" "}
                <span className="font-normal text-muted-foreground">
                  (one per line)
                </span>
              </label>
              <textarea
                id="project-technologies"
                name="technologies"
                className="field-input min-h-[130px] resize-y font-mono text-[12px]"
                defaultValue={project ? toLines(project.technologies) : ""}
              />
            </div>
          </div>
          <div>
            <label htmlFor="project-process" className="field-label">
              Process{" "}
              <span className="font-normal text-muted-foreground">
                (one per line: Title | Description)
              </span>
            </label>
            <textarea
              id="project-process"
              name="process"
              className="field-input min-h-[110px] resize-y font-mono text-[12px]"
              defaultValue={project ? processToText(project.process) : ""}
              placeholder={"Concept | Defined the brand and taxonomy.\nBuild | Implemented the interface."}
            />
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card/40 p-5 sm:p-6">
        <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-primary">
          03 — Publishing
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="project-live" className="field-label">
              Live URL{" "}
              <span className="font-normal text-muted-foreground">
                (optional)
              </span>
            </label>
            <input
              id="project-live"
              name="liveUrl"
              type="url"
              className="field-input"
              defaultValue={project?.liveUrl ?? ""}
            />
          </div>
          <div>
            <label htmlFor="project-github" className="field-label">
              GitHub URL{" "}
              <span className="font-normal text-muted-foreground">
                (optional)
              </span>
            </label>
            <input
              id="project-github"
              name="githubUrl"
              type="url"
              className="field-input"
              defaultValue={project?.githubUrl ?? ""}
            />
          </div>
          <div>
            <label htmlFor="project-status" className="field-label">
              Status
            </label>
            <select
              id="project-status"
              name="status"
              className="field-input"
              defaultValue={project?.status ?? "PUBLISHED"}
            >
              <option value="PUBLISHED">Published</option>
              <option value="DRAFT">Draft</option>
            </select>
          </div>
          <div>
            <label htmlFor="project-accent" className="field-label">
              Preview accent
            </label>
            <select
              id="project-accent"
              name="accent"
              className="field-input"
              defaultValue={project?.accent ?? "indigo"}
            >
              {accents.map((accent) => (
                <option key={accent} value={accent}>
                  {accent}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="project-sort" className="field-label">
              Sort order
            </label>
            <input
              id="project-sort"
              name="sortOrder"
              type="number"
              min={0}
              max={999}
              className="field-input"
              defaultValue={project?.sortOrder ?? 0}
            />
          </div>
          <div className="flex flex-col justify-center gap-2.5 rounded-xl border border-border bg-background/40 px-4 py-3">
            <label className="flex cursor-pointer items-center gap-2.5 text-[12.5px]">
              <input
                type="checkbox"
                name="featured"
                defaultChecked={project?.featured ?? false}
                className="size-4 accent-[var(--primary)]"
              />
              Featured on homepage
            </label>
            <label className="flex cursor-pointer items-center gap-2.5 text-[12.5px]">
              <input
                type="checkbox"
                name="isConcept"
                defaultChecked={project?.isConcept ?? true}
                className="size-4 accent-[var(--primary)]"
              />
              Concept work (not a client project)
            </label>
          </div>
        </div>
      </div>

      <FormNotice error={state?.error} />

      <div className="flex items-center justify-end gap-3">
        <Link
          href="/admin/projects"
          className="rounded-full border border-border px-4 py-2.5 text-[12px] text-muted-foreground transition-colors hover:border-foreground/25 hover:text-foreground"
        >
          Cancel
        </Link>
        <Button type="submit" disabled={pending}>
          {pending ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Saving
            </>
          ) : (
            <>
              <Save className="size-4" />
              Save project
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
