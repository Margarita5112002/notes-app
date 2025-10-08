import { ActivatedRouteSnapshot, RedirectCommand, ResolveFn, Router, RouterStateSnapshot } from "@angular/router";
import { Note, NoteService } from "../services/note.service";
import { inject } from "@angular/core";
import { catchError, of, throwError } from "rxjs";
import { HttpErrorResponse } from "@angular/common/http";

export const noteResolver: ResolveFn<Note> = (route: ActivatedRouteSnapshot, state: RouterStateSnapshot) => {
    const noteService = inject(NoteService)
    const router = inject(Router)
    const noteId = route.paramMap.get('id')!

    return noteService.getNoteById(noteId).pipe(
        catchError((error) => {
            if(error instanceof HttpErrorResponse) {
                if (error.status == 404 || error.status == 401) {
                    return of(new RedirectCommand(router.parseUrl('/not-found')))
                }
            }
            return throwError(() => error)
        })
    )
}