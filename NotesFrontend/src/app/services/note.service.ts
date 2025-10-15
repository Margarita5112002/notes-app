import { inject, Injectable, OnDestroy } from "@angular/core";
import { BehaviorSubject, catchError, finalize, map, of, Subject, switchMap, takeUntil, tap, timer } from "rxjs";
import { Category } from "./category.service";
import { environment } from "../../environments/environment";
import { HttpClient, HttpParams } from "@angular/common/http";
import { AuthService } from "./auth.service";

@Injectable({
    providedIn: 'root'
})
export class NoteService implements OnDestroy {
    private readonly API_URL = `${environment.apiUrl}/notes`
    private readonly http = inject(HttpClient)
    private readonly auth = inject(AuthService)

    private readonly loadingCreate$ = new BehaviorSubject(false)
    private readonly loadingUpdate$ = new BehaviorSubject(false)
    private readonly loadingRead$ = new BehaviorSubject(false)
    private readonly notes$ = new BehaviorSubject<Note[]>([])
    private readonly foundNotes$ = new BehaviorSubject<Note[]>([])
    private readonly destroy$ = new Subject<void>()

    private readonly PER_NOTES = 5
    private oldestNote: Note | null = null
    private canGetMoreNotes$ = new BehaviorSubject<boolean>(true)

    notes = this.notes$.asObservable()
    foundNotes = this.foundNotes$.asObservable()
    loadingCreate = this.loadingCreate$.asObservable()
    loadingUpdate = this.loadingUpdate$.asObservable()
    loadingRead = this.loadingRead$.asObservable()
    canGetMoreNotes = this.canGetMoreNotes$.asObservable()

    constructor() {
        this.loadMoreNotes().subscribe()
    }

    ngOnDestroy(): void {
        this.loadingCreate$.complete()
        this.loadingRead$.complete()
        this.loadingUpdate$.complete()
        this.notes$.complete()
        this.foundNotes$.complete()
        this.canGetMoreNotes$.complete()
        this.destroy$.next()
        this.destroy$.complete()
    }

    getNoteById(id: string, useCache = true) {
        if (useCache) {
            const currNotes = this.notes$.value
            const foundNotes = currNotes.filter(n => n.id == id)
            if (foundNotes.length > 0) return of(foundNotes[0])
        }

        const myUsername = this.auth.currentUsername
        return this.http.get<Note>(`${this.API_URL}/${id}`)
            .pipe(
                map(note => {
                    return {
                        ...note,
                        isOwner: note.user?.username == myUsername
                    }
                }),
                takeUntil(this.destroy$)
            )
    }

    searchNotesByCategory(categoryName: string | null, useCache = true) {
        if (useCache && !this.canGetMoreNotes$.value) {
            return of(this.notes$.value.filter(n => n.category?.name == categoryName))
        }
        if (this.loadingRead$.value) return of([])

        this.loadingRead$.next(true)
        let params = new HttpParams()
            .set("noNotes", this.PER_NOTES)

        if (categoryName == null || categoryName.length <= 0) {
            params = params.append('noCategory', true)
        } else {
            params = params.append('category', categoryName)
        }

        return this.http.get<Note[]>(this.API_URL, { params })
            .pipe(
                tap((data) => {
                    this.foundNotes$.next(data.map(n => ({ ...n, isOwner: true })))
                    console.log(this.foundNotes$.value)
                }),
                catchError(err => {
                    console.log("error getting notes", err)
                    return []
                }),
                finalize(() => this.loadingRead$.next(false)),
                takeUntil(this.destroy$)
            )
    }

    searchNotes(query: string | null, categoryName: string | null, noCategory: boolean, useCache = true) {
        if ((query == null || query.length <= 0) &&
            categoryName == null && !noCategory) return of([])

        if (!this.canGetMoreNotes$.value && useCache) {
            const currNotes = this.notes$.value
            const filteredNotes = currNotes.filter(n => {
                const searchMatch = query == null || query.length <= 0 ||
                    ((n.title != null && n.title.includes(query)) ||
                        n.content.includes(query))

                const categoryMatch = categoryName == null || categoryName.length <= 0 ||
                    (noCategory && n.category == null) ||
                    (!noCategory && n.category != null && n.category.name == categoryName)
                return searchMatch && categoryMatch
            })
            this.foundNotes$.next(filteredNotes)
            return of([])
        }
        if (this.loadingRead$.value) return of([])

        this.loadingRead$.next(true)

        let params = new HttpParams()
            .set("noNotes", 30)

        if (noCategory) {
            params = params.append("noCategory", true)
        } else if (categoryName != null && categoryName.length > 0) {
            params = params.append("category", categoryName)
        }
        
        if (query != null && query.length > 0) {
            params = params.append("search", query)
        }

        return this.http.get<Note[]>(this.API_URL, { params })
            .pipe(
                tap((data) =>
                    this.foundNotes$.next(data.map(n => ({ ...n, isOwner: true })))),
                catchError(err => {
                    console.log("error getting notes", err)
                    return []
                }),
                finalize(() => this.loadingRead$.next(false)),
                takeUntil(this.destroy$)
            )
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

        formData.append('content', request.content)
        formData.append('isPrivate', request.isPrivate ? 'true' : 'false')

        if (request.title) formData.append('title', request.title)
        if (request.categoryId)
            formData.append('categoryId', request.categoryId)
        if (request.categoryName)
            formData.append('categoryName', request.categoryName)
        if (request.categoryColor)
            formData.append('categoryColor', request.categoryColor)
        if (request.image)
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

    update(request: EditNoteRequest) {
        if (this.loadingUpdate$.value) return null

        this.loadingUpdate$.next(true)

        const formData = new FormData();

        formData.append('content', request.content)
        formData.append('isPrivate', request.isPrivate ? 'true' : 'false')
        formData.append('deleteImage', request.deleteImage ? 'true' : 'false')

        if (request.title) formData.append('title', request.title)
        if (request.categoryId)
            formData.append('categoryId', request.categoryId)
        if (request.categoryName)
            formData.append('categoryName', request.categoryName)
        if (request.categoryColor)
            formData.append('categoryColor', request.categoryColor)
        if (request.changeImage)
            formData.append('changeImage', request.changeImage)

        return this.http.put(`${this.API_URL}/${request.id}`, formData)
            .pipe(
                switchMap(() => this.getNoteById(request.id, false)),
                tap(n => this.handleUpdatedNote(n)),
                finalize(() => {
                    this.loadingUpdate$.next(false)
                }),
                takeUntil(this.destroy$)
            )
    }

    private handleNewNotes(newNotes: Note[]) {
        const sortedNewNotes = newNotes.sort().map(n => ({ ...n, isOwner: true }))
        this.oldestNote = newNotes[sortedNewNotes.length - 1]

        const newNotesVal = [...this.notes$.value, ...sortedNewNotes]
        this.notes$.next(newNotesVal)
    }

    private handleNewNote(note: Note) {
        const currNotes = [...this.notes$.value]
        this.notes$.next([{ ...note, isOwner: true }, ...currNotes])
    }

    private handleUpdatedNote(note: Note) {
        const newNotes = [...this.notes$.value]
            .map(n => n.id == note.id ? { ...note, isOwner: true } : n)
        this.notes$.next(newNotes)
    }

    deleteNote(noteId: string) {
        return this.http.delete(`${this.API_URL}/${noteId}`)
            .pipe(
                tap(() => {
                    const currNotes = this.notes$.value
                    this.notes$.next(currNotes.filter(n => n.id != noteId))
                }),
                takeUntil(this.destroy$)
            )
    }

}

export interface CreateNoteRequest {
    title: string | null,
    content: string,
    categoryId?: string,
    categoryName?: string,
    categoryColor?: string,
    isPrivate: boolean,
    image?: File
}

export interface EditNoteRequest {
    id: string,
    title: string | null,
    content: string,
    categoryId?: string,
    categoryName?: string,
    categoryColor?: string,
    changeImage?: File,
    deleteImage: boolean,
    isPrivate: boolean
}

export interface Note {
    id: string,
    title: string | null,
    content: string,
    createdOn: string,
    updatedOn: string,
    category?: Category,
    imagePath: string | null,
    isOwner?: boolean,
    isPrivate: boolean,
    user?: {
        username: string
    }
}