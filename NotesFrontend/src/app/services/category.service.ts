import { HttpClient, httpResource } from "@angular/common/http";
import { Injectable, OnDestroy, OnInit } from "@angular/core";
import { BehaviorSubject, catchError, Subject, takeUntil, tap } from "rxjs";
import { environment } from "../../environments/environment";

@Injectable({
    providedIn: 'root'
})
export class CategoryService implements OnDestroy {
    private readonly API_URL = `${environment.apiUrl}/categories`
    private categories$ = new BehaviorSubject<Category[]>([])
    private loading$ = new BehaviorSubject<boolean>(false)
    private destroy$ = new Subject<void>()

    categories = this.categories$.asObservable()

    constructor(private http: HttpClient) {
        this.initData()
    }

    private initData() {
        if (this.loading$.value) return

        this.loading$.next(true)
        this.http.get<Category[]>(`${this.API_URL}`)
            .pipe(
                tap((data) => {
                    this.categories$.next(data)
                }),
                catchError((error) => {
                    console.error("error loading categories", error)
                    this.categories$.next([])
                    return []
                }),
                takeUntil(this.destroy$)
            ).subscribe()
    }

    ngOnDestroy(): void {
        this.destroy$.next()
        this.destroy$.complete()
    }

    addCategory(category: Category) {
        const currCategories= this.categories$.value
        this.categories$.next([...currCategories, category])
    }

}

export interface Category {
    id: string,
    name: string,
    color: string
}