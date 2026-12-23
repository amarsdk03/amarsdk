export const brandWords = ['amar', 'sdk'] as const;
export const siteName = brandWords.join('');
export const formatPageTitle = (title: string) => `${title} - Amar S.`;

const instagramUsername = 'amar_sdk_';
export const personalInstagram = {
  label: 'Instagram',
  value: `@${instagramUsername}`,
  href: `https://www.instagram.com/${instagramUsername}/`,
};
export const contactEmail = 'amarsdk03@gmail.com';
