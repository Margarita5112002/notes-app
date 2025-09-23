import { NgOptimizedImage } from '@angular/common';
import { Component, inject } from '@angular/core';
import { EyeIconComponent } from "../icons/eye-icon.component";
import { CloseEyeIconComponent } from '../icons/close-eye-icon.component';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';

@Component({
    selector: 'app-sign-in',
    imports: [
    NgOptimizedImage,
    EyeIconComponent,
    CloseEyeIconComponent,
    ReactiveFormsModule,
    RouterLink
],
    templateUrl: './sign-in.component.html',
    styleUrl: './sign-in.component.css'
})
export class SignInComponent {
    private fb = inject(FormBuilder)
    showPassword = false
    signinForm = this.fb.group({
        'userIdentifier': ['', [
            Validators.required
        ],],
        'password': ['', [
            Validators.required
        ]]
    })

    onSignIn() {

    }

    onShowPasswordClick() {
        this.showPassword = !this.showPassword
    }


}
