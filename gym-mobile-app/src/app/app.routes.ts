import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'login', 
    pathMatch: 'full',
  },
  {
    path: 'login',
    loadComponent: () => import('./login/login.page').then( m => m.LoginPage)
  },
  {
    path: 'home',
    loadComponent: () => import('./home/home.page').then((m) => m.HomePage),
  },
  {
    path: 'register',
    loadComponent: () => import('./register/register.page').then( m => m.RegisterPage)
  },
  {
    path: 'members',
    loadComponent: () => import('./members/members.page').then( m => m.MembersPage)
  },
  {
    path: 'add-member',
    loadComponent: () => import('./add-member/add-member.page').then( m => m.AddMemberPage)
  },
  {
    path: 'add-subscription',
    loadComponent: () => import('./pages/add-subscription/add-subscription.page').then( m => m.AddSubscriptionPage)
  },
  {
    path: 'reports',
    loadComponent: () => import('./pages/reports/reports.page').then( m => m.ReportsPage)
  },
  {
    // ✅ FIXED: Removed '/:token'. 
    // This allows the page to load even when the token is a query parameter (?token=...)
    path: 'reset-password', 
    loadComponent: () => import('./pages/reset-password/reset-password.page').then( m => m.ResetPasswordPage)
  },
  {
    path: 'forgot-password',
    loadComponent: () => import('./forgot-password/forgot-password.page').then( m => m.ForgotPasswordPage)
  },
  {
    path: 'attendance',
    loadComponent: () => import('./pages/attendance/attendance.page').then( m => m.AttendancePage)
  },
  {
    path: 'revenue',
    loadComponent: () => import('./revenue/revenue.page').then( m => m.RevenuePage)
  },
  {
    path: 'trainers',
    loadComponent: () => import('./pages/trainers/trainers.page').then( m => m.TrainersPage)
  },
  // ✅ NEW: Added the missing classes route
  {
    path: 'classes',
    loadComponent: () => import('./pages/classes/classes.page').then( m => m.ClassesPage)
  },
  {
    path: 'classes',
    loadComponent: () => import('./pages/classes/classes.page').then( m => m.ClassesPage)
  },
];