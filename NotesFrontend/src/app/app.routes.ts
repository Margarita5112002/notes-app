import { Routes } from '@angular/router';

export const routes: Routes = [
    {        
        path: '',
        loadComponent: () => import('./sign-in/sign-in.component').then(c => c.SignInComponent)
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
        loadComponent: () => import('./home/home.component').then(c => c.HomeComponent)
    }
];
