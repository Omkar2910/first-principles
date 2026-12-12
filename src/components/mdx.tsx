import type { ComponentProps } from "react";
import Link from "next/link";
import { compileMDX } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import rehypePrettyCode from "rehype-pretty-code";
import { ConceptFirst, GoDeeper, KeyTakeaways, LevelTags, MentalModel, Problem, SeniorLens, Tradeoffs } from "./lesson/blocks";
import { AnnotationCard, ErrorCase, Layers, WhatHappens } from "./lesson/cards";
import { Diagram } from "./lesson/Diagram";
import { StepThrough } from "./lesson/StepThrough";
import { Quiz } from "./lesson/Quiz";
import { Flow } from "./lesson/Flow";
import { Scenario } from "./lesson/Scenario";
import * as sims from "./sims";

/** Internal links go through next/link so they pick up basePath and client navigation. */
function MdxLink({ href = "", ...props }: ComponentProps<"a">) {
  if (href.startsWith("/")) return <Link href={href} {...props} />;
  return <a href={href} {...props} />;
}

/** Every component a lesson can use. Add new simulators here. */
const components = {
  a: MdxLink,
  ConceptFirst,
  Problem,
  MentalModel,
  SeniorLens,
  KeyTakeaways,
  GoDeeper,
  Tradeoffs,
  LevelTags,
  Quiz,
  Flow,
  Diagram,
  StepThrough,
  Layers,
  ErrorCase,
  AnnotationCard,
  WhatHappens,
  Scenario,
  ...sims,
};

export async function renderLesson(source: string) {
  const { content } = await compileMDX({
    source,
    components,
    options: {
      // Lessons are our own trusted content and pass arrays/objects as props.
      blockJS: false,
      mdxOptions: {
        remarkPlugins: [remarkGfm],
        rehypePlugins: [
          rehypeSlug,
          [rehypePrettyCode, { theme: { light: "github-light", dark: "github-dark-dimmed" }, keepBackground: false }],
        ],
      },
    },
  });
  return content;
}
