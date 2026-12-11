import {
  home,
  homeOutline,
  book,
  bookOutline,
  clipboard,
  clipboardOutline,
  person,
  personOutline,
  statsChart,
  statsChartOutline,
  people,
  peopleOutline,
  documentText,
  documentTextOutline,
  download,
  downloadOutline,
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
    { id: 'stages', label: 'Tahapan', path: '/app/stages', icon: clipboard, outlineIcon: clipboardOutline },
    { id: 'materials', label: 'Materi', path: '/app/materials', icon: book, outlineIcon: bookOutline },
    { id: 'results', label: 'Hasil', path: '/app/results', icon: statsChart, outlineIcon: statsChartOutline },
    { id: 'profile', label: 'Akun', path: '/app/account', icon: person, outlineIcon: personOutline },
  ],
  admin: [
    { id: 'overview', label: 'Dashboard', path: '/admin/overview', icon: statsChart, outlineIcon: statsChartOutline },
    { id: 'respondents', label: 'Data Pengguna', path: '/admin/respondents', icon: people, outlineIcon: peopleOutline },
    { id: 'results', label: 'Hasil Tes', path: '/admin/results', icon: documentText, outlineIcon: documentTextOutline },
    { id: 'export', label: 'Ekspor Data', path: '/admin/export', icon: download, outlineIcon: downloadOutline },
  ],
};
export function isNavigationActive(path: string, item: NavigationItem): boolean {
  if (item.id === 'stages' && ['/app/pretest', '/app/posttest', '/app/simulation'].includes(path)) return true;
  return path === item.path || path.startsWith(`${item.path}/`);
}
