import { Component, inject } from "@angular/core";
import { MatIconModule } from "@angular/material/icon";
import { Router } from "@angular/router";
import { AuthService } from "../services/auth.service";

@Component({
    selector: 'app-nav',
    templateUrl: './app-nav.component.html',
    styleUrl: './app-nav.component.css',
    imports: [MatIconModule],
})
export class AppNavComponent {
    private router = inject(Router)
    private authService = inject(AuthService)

    createNewNote() {
        this.router.navigate(['/', 'new-note'])
    }

    logout() {
        this.authService.logout()
        this.router.navigate(['/', 'login'])
    }
}