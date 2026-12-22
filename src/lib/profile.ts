import type { Project } from './media';
import { copy, type Locale } from '../i18n/utils';

export const updatedAt = '2026-12-23';

export const socials: { name: string; href?: string }[] = [
  { name: 'Instagram', href: 'https://www.instagram.com/amar_sdk_/' },
  { name: 'LinkedIn', href: 'https://www.linkedin.com/in/amar-sidkir/' },
  { name: 'GitHub', href: 'https://github.com/amarsdk03' },
];

export function skillGroups(locale: Locale) {
  const t = copy[locale].profile;
  return [
    {
      title: t.motion,
      skills: [
        { icon: 'devicon-plain:aftereffects', name: 'Adobe After Effects', href: 'https://www.adobe.com/products/aftereffects.html' },
        { icon: 'devicon-plain:premierepro', name: 'Adobe Premiere Pro', href: 'https://www.adobe.com/products/premiere.html' },
        { icon: 'lucide:camera', name: t.camera },
        { icon: 'lucide:wand-sparkles', name: { it: 'Effetti visivi', en: 'Visual effects' } },
        { icon: 'lucide:palette', name: 'Color grading' },
        { icon: 'lucide:audio-lines', name: 'Sound design' },
      ],
    },
    {
      title: t.design,
      skills: [
        { icon: 'devicon-plain:photoshop', name: 'Adobe Photoshop', href: 'https://www.adobe.com/products/photoshop.html' },
        { icon: 'devicon-plain:figma', name: 'Figma', href: 'https://www.figma.com/' },
        { icon: 'boxicons:canva', name: 'Canva' },
      ],
    },
    {
      title: t.development,
      skills: [
        { icon: 'devicon-plain:javascript', name: 'JavaScript' },
        { icon: 'devicon-plain:typescript', name: 'TypeScript', href: 'https://www.typescriptlang.org/' },
        { icon: 'devicon-plain:css3', name: 'CSS' },
        { icon: 'brand:react', name: 'React' },
        { icon: 'devicon-plain:nextjs', name: 'Next.js' },
        { icon: 'devicon-plain:vuejs', name: 'Vue.js' },
        { icon: 'lucide:database', name: 'SQL' },
        { icon: 'devicon-plain:supabase', name: 'Supabase' },
        { icon: 'devicon-plain:webstorm', name: 'WebStorm' },
        { icon: 'devicon-plain:git', name: 'Git', href: 'https://git-scm.com/' },
        { icon: 'brand:codex', name: 'Codex' },
        { icon: 'lucide:brain-circuit', name: { it: 'Sviluppo AI', en: 'AI development' } },
      ],
    },
  ] satisfies { title: string; skills: Project['data']['skills'] }[];
}
