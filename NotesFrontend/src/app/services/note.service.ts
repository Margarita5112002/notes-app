import { inject, Injectable, OnDestroy } from "@angular/core";
import { BehaviorSubject, catchError, finalize, Subject, takeUntil, tap, throwError } from "rxjs";
import { Category } from "./category.service";
import { environment } from "../../environments/environment";
import { HttpClient, HttpParams } from "@angular/common/http";

@Injectable({
    providedIn: 'root'
})
export class NoteService implements OnDestroy {
    public readonly IMAGE_URL = `${environment.apiUrl}/images/`
    private readonly API_URL = `${environment.apiUrl}/notes`
    private readonly http = inject(HttpClient)

    private readonly loadingCreate$ = new BehaviorSubject(false)
    private readonly loadingRead$ = new BehaviorSubject(false)
    private readonly notes$ = new BehaviorSubject<Note[]>([])
    private readonly destroy$ = new Subject<void>()

    private readonly PER_NOTES = 5
    private oldestNote: Note | null = null
    private canGetMoreNotes$ = new BehaviorSubject<boolean>(true)

    notes = this.notes$.asObservable()
    loadingCreate = this.loadingCreate$.asObservable()
    canGetMoreNotes = this.canGetMoreNotes$.asObservable()

    constructor() {
        this.loadMoreNotes().subscribe()
    }

    ngOnDestroy(): void {
        this.loadingCreate$.complete()
        this.loadingRead$.complete()
        this.notes$.complete()
        this.canGetMoreNotes$.complete()
        this.destroy$.next()
        this.destroy$.complete()
    }

    loadMoreNotes() {
        if (this.loadingRead$.value ||
            !this.canGetMoreNotes$.value) return this.notes

        this.loadingRead$.next(true)

        const params = new HttpParams()
            .set("noNotes", this.PER_NOTES)
            .set("lastnote", this.oldestNote?.id ?? '')
        return this.http.get<Note[]>(this.API_URL, { params })
            .pipe(
                tap((notes) => {
                    if (notes.length < this.PER_NOTES) {
                        this.canGetMoreNotes$.next(false)
                    }
                    this.handleNewNotes(notes)
                }),
                catchError(err => {
                    console.log("error getting notes", err)
                    return []
                }),
                finalize(() => this.loadingRead$.next(false)),
                takeUntil(this.destroy$)
            )
    }

    create(request: CreateNoteRequest) {
        if (this.loadingCreate$.value) return null

        this.loadingCreate$.next(true)

        const formData = new FormData();

        if(request.title) formData.append('title', request.title)
        formData.append('content', request.content)
        if(request.categoryId) 
            formData.append('categoryId', request.categoryId)
        if(request.categoryName) 
            formData.append('categoryName', request.categoryName)
        if(request.categoryColor) 
            formData.append('categoryColor', request.categoryColor)
        if(request.image)
            formData.append('image', request.image)

        return this.http.post<Note>(this.API_URL, formData)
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

    private handleNewNotes(newNotes: Note[]) {
        newNotes.sort()
        this.oldestNote = newNotes[newNotes.length - 1]

        const newNotesVal = [...this.notes$.value, ...newNotes]
        this.notes$.next(newNotesVal)
    }

    private handleNewNote(note: Note) {
        const currNotes = [...this.notes$.value]
        this.notes$.next([note, ...currNotes])
    }

}

export interface CreateNoteRequest {
    title: string | null,
    content: string,
    categoryId?: string,
    categoryName?: string,
    categoryColor?: string,
    image?: File
}

export interface Note {
    id: string,
    title: string | null,
    content: string,
    createdOn: string,
    updatedOn: string,
    category?: Category,
    imagePath: string | null
}