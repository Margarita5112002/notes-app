import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
    {        
        path: '',
        loadComponent: () => import('./home/home.component').then(c => c.HomeComponent),
        canActivate: [authGuard]
    },
    {        
        path: 'login',
        loadComponent: () => import('./sign-in/sign-in.component').then(c => c.SignInComponent)
    },
    {        
        path: 'register',
        loadComponent: () => import('./register/register.component').then(c => c.RegisterComponent)
    },
    {
        path: 'home',
        loadComponent: () => import('./home/home.component').then(c => c.HomeComponent),
        canActivate: [authGuard]
    },
    {
        path: 'new-note',
        loadComponent: () => import('./note-form/note-form.component').then(c => c.NoteFormComponent),
        canActivate: [authGuard]
    }
];
