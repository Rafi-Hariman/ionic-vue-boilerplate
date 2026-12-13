import { createRouter, createWebHistory } from '@ionic/vue-router';
import type { RouteRecordRaw } from 'vue-router';

import { navigation } from '@/config/navigation';
import type { Role } from '@/types';

function menuRoutes(role: Role): RouteRecordRaw[] {
  return navigation[role].map((item): RouteRecordRaw => {
    const path = item.path.split('/').pop()!;
    if (role === 'respondent' && item.id === 'stages') {
      return { path, name: `${role}-${item.id}`, redirect: '/app/home' };
    }
    return {
      path,
      name: `${role}-${item.id}`,
      component:
        role === 'admin' ? () => import('../views/v3/AdminPage.vue') : () => import('../views/v3/LearningPage.vue'),
      props: { page: item.id === 'profile' ? 'account' : item.id },
      meta: { title: item.label },
    };
  });
}

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    component: () => import('../views/NotFoundPage.vue'),
  },
  {
    path: '/login',
    name: 'login',
    meta: { guestOnly: true, title: 'Login' },
    component: () => import('../views/auth/LoginPage.vue'),
  },
  {
    path: '/register',
    name: 'register',
    meta: { guestOnly: true, title: 'Create Account' },
    redirect: '/login',
  },
  {
    path: '/forgot-password',
    name: 'forgot-password',
    meta: { guestOnly: true, title: 'Forgot Password' },
    component: () => import('../views/auth/ForgotPasswordPage.vue'),
  },
  {
    path: '/home',
    redirect: '/app/home',
  },
  {
    path: '/app',
    component: () => import('../components/layout/RespondentShell.vue'),
    meta: { role: 'respondent' },
    children: [
      { path: '', redirect: '/app/home' },
      ...menuRoutes('respondent'),
      { path: 'profile', redirect: '/app/account' },
      { path: 'surveys', redirect: '/app/stages' },
      {
        path: 'pretest',
        component: () => import('../views/v3/TestPage.vue'),
        props: { type: 'pretest' },
        meta: { title: 'Pretest' },
      },
      {
        path: 'posttest',
        component: () => import('../views/v3/TestPage.vue'),
        props: { type: 'posttest' },
        meta: { title: 'Posttest' },
      },
      { path: 'simulation', component: () => import('../views/v3/SimulationPage.vue'), meta: { title: 'Simulasi AI' } },
      ...(['module', 'video', 'poster'] as const).map((kind): RouteRecordRaw => ({
        path: `materials/${kind}`,
        component: () => import('../views/v3/MediaPage.vue'),
        props: { kind },
        meta: { title: kind === 'module' ? 'Modul interaktif' : kind === 'video' ? 'Video' : 'E-poster' },
      })),
      {
        path: 'materials/:id',
        component: () => import('../views/respondent/MaterialDetailPage.vue'),
        meta: { title: 'Detail materi' },
      },
    ],
  },
  {
    path: '/admin',
    component: () => import('../components/layout/AdminShell.vue'),
    meta: { role: 'admin' },
    children: [
      { path: '', redirect: '/admin/overview' },
      ...menuRoutes('admin'),
      { path: 'dashboard', redirect: '/admin/overview' },
      { path: 'users', redirect: '/admin/results' },
      { path: 'respondents', redirect: '/admin/results' },
      { path: 'export', redirect: '/admin/results' },
      { path: 'content', redirect: '/admin/overview' },
    ],
  },
  {
    path: '/session-error',
    name: 'session-error',
    component: () => import('../views/SessionErrorPage.vue'),
    meta: { title: 'Pemulihan sesi' },
  },
  {
    path: '/app/:pathMatch(.*)*',
    component: () => import('../views/NotFoundPage.vue'),
    meta: { role: 'respondent', title: 'Halaman tidak ditemukan' },
  },
  {
    path: '/survey/:id',
    name: 'survey-fill',
    component: () => import('../views/respondent/SurveyPage.vue'),
    meta: { role: 'respondent', title: 'Isi kuesioner' },
  },
  {
    path: '/survey/:id/done',
    name: 'survey-done',
    component: () => import('../views/respondent/SurveyDonePage.vue'),
    meta: { role: 'respondent', title: 'Kuesioner selesai' },
  },
  {
    path: '/survey/:pathMatch(.*)*',
    component: () => import('../views/NotFoundPage.vue'),
    meta: { role: 'respondent', title: 'Halaman tidak ditemukan' },
  },
  {
    path: '/admin/:pathMatch(.*)*',
    component: () => import('../views/NotFoundPage.vue'),
    meta: { role: 'admin', title: 'Halaman tidak ditemukan' },
  },
  {
    path: '/:pathMatch(.*)*',
    component: () => import('../views/NotFoundPage.vue'),
    meta: { title: 'Halaman tidak ditemukan' },
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

export default router;
