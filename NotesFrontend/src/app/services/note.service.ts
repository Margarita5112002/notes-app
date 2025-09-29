import { inject, Injectable, OnDestroy } from "@angular/core";
import { BehaviorSubject, finalize, Subject, takeUntil, tap } from "rxjs";
import { Category } from "./category.service";
import { environment } from "../../environments/environment";
import { HttpClient } from "@angular/common/http";

@Injectable({
    providedIn: 'root'
})
export class NoteService implements OnDestroy {
    private readonly API_URL = `${environment.apiUrl}/notes`
    private readonly http = inject(HttpClient)

    private readonly loadingCreate$ = new BehaviorSubject(false)
    private readonly notes$ = new BehaviorSubject<Note[]>([])
    private readonly destroy$ = new Subject<void>()

    loadingCreate = this.loadingCreate$.asObservable()

    ngOnDestroy(): void {
        this.destroy$.next()
        this.destroy$.complete()
    }

    create(request: CreateNoteRequest) {
        if(this.loadingCreate$.value) return null

        this.loadingCreate$.next(true)

        return this.http.post<Note>(this.API_URL, request)
            .pipe(
                tap((data) => {
                    this.handleNewNote(data)
                }),
                finalize(() => {
                    this.loadingCreate$.next(false)
                }),
                takeUntil(this.destroy$)
            )
    }

    private handleNewNote(note: Note) {
        const currNotes = [...this.notes$.value]
        this.notes$.next([...currNotes, note])
    }

}

export interface CreateNoteRequest {
    title: string | null,
    content: string,
    categoryId?: string,
    categoryName?: string,
    categoryColor?: string
}

interface Note {
    id: string, 
    title: string | null,
    content: string,
    createdOn: string,
    updatedOn: string,
    category?: Category
}