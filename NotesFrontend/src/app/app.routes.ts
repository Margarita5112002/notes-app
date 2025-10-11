import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { noteResolver } from './resolvers/note.resolver';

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
        loadComponent: () => import('./create-note-form/create-note-form.component').then(c => c.CreateNoteFormComponent),
        canActivate: [authGuard]
    },
    {
        path: 'edit-note/:id',
        loadComponent: () => import('./edit-note-form/edit-note-form.component').then(c => c.EditNoteFormComponent),
        canActivate: [authGuard],
        resolve: {
            note: noteResolver
        }
    },
    {
        path: 'note/:id',
        loadComponent: () => import('./note-view/note-view.component').then(c => c.NoteViewComponent),
        canActivate: [authGuard],
        resolve: {
            note: noteResolver
        }
    },
    {
        path: '**',
        loadComponent: () => import('./notfound/notfound.component').then(c => c.NotFoundComponent),
        title: 'Not Found'
    }
];
