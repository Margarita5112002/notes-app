import { inject, Injectable, OnDestroy, SecurityContext } from "@angular/core";
import { environment } from "../../environments/environment";
import { HttpClient } from "@angular/common/http";
import { BehaviorSubject, Subject, takeUntil } from "rxjs";
import { DomSanitizer } from "@angular/platform-browser";

@Injectable({
    providedIn: 'root'
})
export class ImageService implements OnDestroy {
    private readonly IMAGE_URL = `${environment.apiUrl}/images/`
    private http = inject(HttpClient)
    private sanitizer: DomSanitizer = inject(DomSanitizer)

    private imagesState = new Map<string, BehaviorSubject<ImageState>>()
    private destroy$ = new Subject<void>()

    ngOnDestroy(): void {
        this.imagesState.forEach((val, key) => {
            const state = val.value
            if(state.imageUrl) URL.revokeObjectURL(state.imageUrl)
            val.complete()
        })
        this.destroy$.next()
        this.destroy$.complete()
    }

    getImage(imagename: string) {
        if (this.imagesState.has(imagename))
            return this.imagesState.get(imagename)

        this.imagesState.set(imagename, new BehaviorSubject<ImageState>({
            loading: true,
            error: false,
            imageUrl: null
        }))

        this.http.get(this.IMAGE_URL + imagename, {
            responseType: 'blob'
        })
        .pipe(takeUntil(this.destroy$))
        .subscribe({
            next: data => {
                const objectUrl = URL.createObjectURL(data)
                const cleanUrl = this.sanitizer.sanitize(SecurityContext.URL, objectUrl)
                this.updateImageState(imagename, cleanUrl)
            },
            error: err => {
                this.handleImageError(imagename, err)
            }
        })

        return this.imagesState.get(imagename)
    }

    private updateImageState(imagename: string, imageUrl: string | null) {
        this.imagesState.get(imagename)?.next({
            loading: false,
            error: imageUrl == null,
            imageUrl: imageUrl
        })
    }

    private handleImageError(imagename: string, err: any) {
        console.error('error loading image', imagename, err)
        this.imagesState.get(imagename)?.next({
            loading: false, 
            error: true,
            imageUrl: null
        })
    }

}

interface ImageState {
    imageUrl: string | null,
    loading: boolean,
    error: boolean
}