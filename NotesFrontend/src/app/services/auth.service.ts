import { HttpClient } from "@angular/common/http";
import { inject, Injectable, OnDestroy } from "@angular/core";
import { environment } from "../../environments/environment";
import { BehaviorSubject, catchError, finalize, Observable, of, Subject, switchMap, takeUntil, tap, timer } from "rxjs";

@Injectable({
    providedIn: 'root'
})
export class AuthService implements OnDestroy {
    private readonly API_URL = `${environment.apiUrl}/auth`
    private http = inject(HttpClient)

    private loginLoading = new BehaviorSubject<boolean>(false)
    private accessTokenSubject = new BehaviorSubject<string>("")
    private refreshTokenSubject = new BehaviorSubject<string>("")
    private username: string | null = null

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
        this.username = localStorage.getItem('username')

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
        localStorage.setItem('username', this.username ?? "")
    }

    private deleteStore() {
        localStorage.removeItem('accessToken')
        localStorage.removeItem('refreshToken')
        localStorage.removeItem('username')
    }

    getLoginLoadingObservable() {
        return this.loginLoading.asObservable()
    }
    getRegisterLoadingObservable() {
        return this.registerLoading.asObservable()
    }

    register(request: RegisterRequest) {
        if (this.registerLoading.value) return of('loading')

        this.registerLoading.next(true)
        return this.http.post(`${this.API_URL}/register`, request)
            .pipe(
                finalize(() => {
                    this.registerLoading.next(false)
                }),
                takeUntil(this.destroy$)
            )
    }

    login(request: LoginRequest): Observable<string | LoginResponse> {
        if (this.loginLoading.value) return of('loading')

        this.loginLoading.next(true)
        return this.http.post<LoginResponse>(`${this.API_URL}/login`, request)
            .pipe(
                tap((data) => {
                    console.log(data)
                    this.accessTokenSubject.next(data.accessToken)
                    this.refreshTokenSubject.next(data.refreshToken)
                    this.username = data.username
                    this.storeTokens()
                }),
                catchError((error) => {
                    console.log("loginerror", error)
                    this.deleteStore()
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
    refreshToken: string,
    username: string
}