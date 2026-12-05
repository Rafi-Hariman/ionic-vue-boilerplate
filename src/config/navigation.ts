import {
  albums,
  albumsOutline,
  book,
  bookOutline,
  clipboard,
  clipboardOutline,
  documentText,
  documentTextOutline,
  home,
  homeOutline,
  people,
  peopleOutline,
  person,
  personOutline,
  statsChart,
  statsChartOutline,
} from 'ionicons/icons';

import type { Role } from '@/types';

export interface NavigationItem {
  id: string;
  label: string;
  path: string;
  icon: string;
  outlineIcon: string;
}

export const navigation: Record<Role, NavigationItem[]> = {
  respondent: [
    { id: 'home', label: 'Beranda', path: '/app/home', icon: home, outlineIcon: homeOutline },
    { id: 'materials', label: 'Materi', path: '/app/materials', icon: book, outlineIcon: bookOutline },
    { id: 'surveys', label: 'Kuesioner', path: '/app/surveys', icon: clipboard, outlineIcon: clipboardOutline },
    { id: 'profile', label: 'Profil', path: '/app/profile', icon: person, outlineIcon: personOutline },
  ],
  admin: [
    { id: 'overview', label: 'Ringkasan', path: '/admin/overview', icon: statsChart, outlineIcon: statsChartOutline },
    { id: 'respondents', label: 'Responden', path: '/admin/respondents', icon: people, outlineIcon: peopleOutline },
    { id: 'results', label: 'Hasil', path: '/admin/results', icon: documentText, outlineIcon: documentTextOutline },
    { id: 'content', label: 'Konten', path: '/admin/content', icon: albums, outlineIcon: albumsOutline },
  ],
};

export function isNavigationActive(path: string, item: NavigationItem): boolean {
  return path === item.path || path.startsWith(`${item.path}/`);
}
