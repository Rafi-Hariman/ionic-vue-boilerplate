import { createRouter, createWebHistory } from '@ionic/vue-router';
import type { RouteRecordRaw } from 'vue-router';

import { navigation } from '@/config/navigation';
import type { Role } from '@/types';

function menuRoutes(role: Role): RouteRecordRaw[] {
  return navigation[role].map((item): RouteRecordRaw => ({
    path: item.id,
    name: `${role}-${item.id}`,
    component:
      role === 'respondent' && item.id === 'home'
        ? () => import('../views/respondent/HomePage.vue')
        : role === 'respondent' && item.id === 'materials'
          ? () => import('../views/respondent/MaterialsPage.vue')
          : role === 'respondent' && item.id === 'profile'
            ? () => import('../views/respondent/ProfilePage.vue')
            : item.id === 'overview'
              ? () => import('../views/RoleHomePage.vue')
              : () => import('../views/NavigationPage.vue'),
    props: { title: item.label, profile: item.id === 'profile' },
    meta: { title: item.label },
  }));
}

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    component: () => import('../views/NotFoundPage.vue'),
  },
  {
    path: '/login',
    name: 'login',
    meta: { guestOnly: true, title: 'Log in' },
    component: () => import('../views/auth/LoginPage.vue'),
  },
  {
    path: '/register',
    name: 'register',
    meta: { guestOnly: true, title: 'Create Account' },
    component: () => import('../views/auth/RegisterPage.vue'),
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
    children: [{ path: '', redirect: '/admin/overview' }, ...menuRoutes('admin')],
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
