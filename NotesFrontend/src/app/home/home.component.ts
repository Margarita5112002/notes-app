import { Component, inject, OnInit } from "@angular/core";
import { NotesListComponent } from "./notes-list/notes-list.component";
import { AuthService } from "../services/auth.service";

@Component({
    selector: 'app-home',
    styleUrl: './home.component.css',
    templateUrl: './home.component.html',
    imports: [NotesListComponent]
})
export class HomeComponent {

}