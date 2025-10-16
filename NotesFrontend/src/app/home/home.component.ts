import { Component } from "@angular/core";
import { NotesListComponent } from "./notes-list/notes-list.component";
import { AppNavComponent } from "../app-nav/app-nav.component";

@Component({
    selector: 'app-home',
    styleUrl: './home.component.css',
    templateUrl: './home.component.html',
    imports: [NotesListComponent, AppNavComponent]
})
export class HomeComponent {

}