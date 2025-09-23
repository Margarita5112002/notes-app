import { AsyncPipe, NgOptimizedImage } from '@angular/common';
import { Component, inject } from '@angular/core';
import { EyeIconComponent } from "../icons/eye-icon.component";
import { CloseEyeIconComponent } from '../icons/close-eye-icon.component';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
    selector: 'app-sign-in',
    imports: [
        NgOptimizedImage,
        EyeIconComponent,
        CloseEyeIconComponent,
        ReactiveFormsModule,
        RouterLink,
        AsyncPipe
    ],
    templateUrl: './sign-in.component.html',
    styleUrl: './sign-in.component.css'
})
export class SignInComponent {
    private fb = inject(FormBuilder)
    private authService = inject(AuthService)
    private router = inject(Router)
    showPassword = false
    signinForm = this.fb.group({
        'userIdentifier': ['', [
            Validators.required
        ],],
        'password': ['', [
            Validators.required
        ]]
    })
    signinError: string | null = null
    loading$ = this.authService.getLoginLoadingObservable()

    get userIdentifier() {
        return this.signinForm.controls.userIdentifier
    }

    get passwordControl() {
        return this.signinForm.controls.password
    }

    onSignIn() {
        if (this.signinForm.valid) {
            this.authService.login({
                userIdentifier: this.userIdentifier.value ?? "",
                password: this.passwordControl.value ?? ""
            }).subscribe(data => {
                if(typeof(data) == 'string') {
                    this.signinError = data
                } else {
                    this.router.navigate(['/', 'home'])
                }
            })
        }
    }

    onShowPasswordClick() {
        this.showPassword = !this.showPassword
    }


}
