"use client";

import React from "react";
import { PROJECTS } from "../../data/portfolio";
import { useApp } from "../../context/AppContext";
import { AppButton } from "../../components/AppButton";
import { Icon3D } from "../../components/Icon3D";
import { sfx } from "../../lib/sfx";

export function WorkDetailClient({ slug }: { slug: string }) {
  const { navigateTo } = useApp();
  const idx = PROJECTS.findIndex((p) => p.slug === slug);
  const project = PROJECTS[idx >= 0 ? idx : 0];
  const nextProject = PROJECTS[(idx >= 0 ? idx + 1 : 1) % PROJECTS.length];

  return (
    <div className="relative w-full">
      <div className="is-faded absolute inset-0 dot-grid" aria-hidden="true" />
      <article className="relative px-x-site py-16 lg:py-24 flex justify-center">
        <div className="container">
          <div className="mb-10 flex items-center justify-between">
            <AppButton
              to="/work"
              label="All Projects"
              className="border border-dark hover:text-red-accent hover:border-red-accent"
            />
            <Icon3D icon="codeIcon" label="Code 3D Icon" />
          </div>

          <p className="heading-xs text-with-brackets text-red-accent mb-4">{project.category}</p>
          <h1 className="display-l lg:heading-xl mb-6">{project.title}</h1>
          <p className="text-body-s text-blue-gray mb-10">
            {project.role} — {project.year}
          </p>

          <div className="relative w-full aspect-video bg-dark border-2 border-dark overflow-hidden mb-14">
            <video
              src={project.video.src}
              poster={project.image.src}
              autoPlay
              loop
              muted
              playsInline
              className="w-full h-full object-cover"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 mb-20">
            <div className="lg:col-span-7">
              <h2 className="heading-s mb-4">Overview</h2>
              <p className="text-body text-dark/85">{project.summary}</p>
            </div>
            <div className="lg:col-span-5">
              <h2 className="heading-s mb-4">Tech Stack</h2>
              <ul className="flex flex-wrap gap-3">
                {project.stack.map((tech) => (
                  <li
                    key={tech}
                    className="px-4 py-2 border border-secondary-gray heading-xs text-dark bg-light"
                  >
                    {tech}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="border-t border-secondary-gray pt-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <p className="heading-xs text-blue-gray mb-2">Next Case Study</p>
              <h3 className="display-m lg:heading-m">{nextProject.title}</h3>
            </div>
            <a
              href={nextProject.to}
              onClick={(e) => {
                e.preventDefault();
                sfx.play("clickSpecial");
                navigateTo(nextProject.to);
              }}
              className="px-6 py-4 border border-dark heading-xs hover:bg-red-accent hover:text-light hover:border-red-accent transition-colors"
            >
              View {nextProject.title} &gt;&gt;
            </a>
          </div>
        </div>
      </article>
    </div>
  );
}
