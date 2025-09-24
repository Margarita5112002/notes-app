import { HttpClient } from "@angular/common/http";
import { inject, Injectable, OnDestroy } from "@angular/core";
import { environment } from "../../environments/environment";
import { BehaviorSubject, catchError, concatMap, finalize, interval, map, Observable, of, Subject, switchMap, takeUntil, timer } from "rxjs";

@Injectable({
    providedIn: 'root'
})
export class AuthService implements OnDestroy {
    private readonly API_URL = environment.apiUrl
    private http = inject(HttpClient)
    private validusername = "admin123"
    private validpass = "123456"

    private loginLoading = new BehaviorSubject<boolean>(false)
    private accessTokenSubject = new BehaviorSubject<string>("");
    private refreshTokenSubject = new BehaviorSubject<string>("");

    private registerLoading = new BehaviorSubject<boolean>(false)

    private destroy$ = new Subject<void>();

    get currentAccessToken() {
        return this.accessTokenSubject.value
    }

    get isAuthenticated() {
        return this.currentAccessToken != null &&
            this.currentAccessToken.length > 0
    }

    constructor() {
        const accessToken = localStorage.getItem('accessToken')
        const refreshToken = localStorage.getItem('refreshToken')

        this.accessTokenSubject.next(accessToken ?? "")
        this.refreshTokenSubject.next(refreshToken ?? "")
    }

    ngOnDestroy(): void {
        this.accessTokenSubject.complete()
        this.refreshTokenSubject.complete()
        this.destroy$.next();
        this.destroy$.complete();
    }

    private storeTokens() {
        const accessToken = this.accessTokenSubject.value
        const refreshToken = this.refreshTokenSubject.value
        localStorage.setItem('accessToken', accessToken)
        localStorage.setItem('refreshToken', refreshToken)
    }

    private deleteTokensFromStore() {
        localStorage.removeItem('accessToken')
        localStorage.removeItem('refreshToken')
    }

    getLoginLoadingObservable() {
        return this.loginLoading.asObservable()
    }

    register(request: RegisterRequest) {
        if (this.registerLoading.value) return of('loading')
        
        
    }

    login(request: LoginRequest): Observable<string | LoginResponse> {
        if (this.loginLoading.value) return of('loading')

        this.loginLoading.next(true)
        return timer(1000).pipe(
            switchMap(() => {
                if (this.validusername == request.userIdentifier &&
                    this.validpass == request.password) {
                    this.accessTokenSubject.next("valid")
                    this.refreshTokenSubject.next("valid")
                    this.storeTokens()
                    return of({
                        accessToken: 'valid',
                        refreshToken: 'valid',
                    } as LoginResponse)
                }

                this.accessTokenSubject.next("")
                this.refreshTokenSubject.next("")
                this.deleteTokensFromStore()
                return of('username or password is wrong')
            }),
            catchError(() => {
                return of('username or password is wrong')
            }),
            finalize(() => {
                this.loginLoading.next(false)
            }),
            takeUntil(this.destroy$)
        )
    }

}


interface RegisterRequest {
    username: string,
    email: string,
    password: string
}

interface LoginRequest {
    userIdentifier: string,
    password: string
}

interface LoginResponse {
    accessToken: string,
    refreshToken: string
}