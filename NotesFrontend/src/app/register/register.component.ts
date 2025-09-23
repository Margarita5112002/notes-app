import { Component, inject } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { EyeIconComponent } from '../icons/eye-icon.component';
import { CloseEyeIconComponent } from '../icons/close-eye-icon.component';
import { NgOptimizedImage } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
    selector: 'app-register',
    imports: [
        NgOptimizedImage,
        ReactiveFormsModule,
        RouterLink,
        EyeIconComponent,
        CloseEyeIconComponent
    ],
    templateUrl: './register.component.html',
    styleUrl: './register.component.css'
})
export class RegisterComponent {
    private fb = inject(FormBuilder)

    registerForm = this.fb.group({
        'username': ['', [
            Validators.required,
            Validators.minLength(6),
            Validators.maxLength(50),
            Validators.pattern(/[^@]+/) // cannot contain @
        ],],
        'email': ['', [
            Validators.required,
            Validators.email
        ]],
        'password': ['', [
            Validators.required,
            Validators.minLength(6),
            Validators.maxLength(150)
        ]],
        'confirmPassword': ['', [
            Validators.required,
            Validators.minLength(6),
            Validators.maxLength(150)
        ]]
    })
    showPassword = false

    get usernameControl() {
        return this.registerForm.controls.username
    }

    get emailControl() {
        return this.registerForm.controls.email
    }

    get passwordControl() {
        return this.registerForm.controls.password
    }

    get confirmationControl() {
        return this.registerForm.controls.confirmPassword
    }

    private confirmPasswordValidator = (control: AbstractControl): ValidationErrors | null => {
        const confirm = control.value
        const currpass = this.registerForm.controls.password.value
        return confirm != currpass ? 
            {wrongConfirmPassword: {value: confirm}} : null;
    }

    constructor() {
        this.registerForm.controls.confirmPassword.addValidators(this.confirmPasswordValidator)
    }

    onRegister() {

    }

    onShowPasswordClick() {
        this.showPassword = !this.showPassword
    }
}
