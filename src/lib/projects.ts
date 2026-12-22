import { getCollection, getEntry } from 'astro:content';
import type { Project } from './media';

export async function getProjects(): Promise<Project[]> {
  const [main, other] = await Promise.all([getCollection('projects'), getEntry('other', 'altro')]);
  const projects: Project[] = main.map(({ id, data }) => ({
    id,
    standalone: false,
    data: { ...data, title: { it: data.title, en: data.title } },
  }));
  for (const work of other?.data.works ?? []) {
    projects.push({
      id: work.card.id,
      standalone: true,
      data: {
        title: work.title,
        description: work.description,
        seoDescription: work.seoDescription,
        period: work.period,
        createdAt: work.createdAt,
        updatedAt: work.updatedAt,
        order: work.order,
        cover: { light: work.poster },
        sections: [{ layout: 'single', media: [work] }, ...work.sections],
        references: work.references,
        skills: work.skills,
      },
    });
  }
  if (new Set(projects.map(({ id }) => id)).size !== projects.length) {
    throw new Error('Ogni progetto deve avere uno slug univoco.');
  }
  return projects;
}

export async function projectPaths() {
  return (await getProjects()).map((project) => ({ params: { slug: project.id }, props: { project } }));
}

export function latestProjects(projects: Project[]) {
  return projects
    .toSorted((a, b) => b.data.createdAt.localeCompare(a.data.createdAt) || a.data.order - b.data.order)
    .slice(0, 10);
}
