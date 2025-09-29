import { Component } from "@angular/core";
import { NotesListComponent } from "./notes-list/notes-list.component";

@Component({
    selector: 'app-home',
    styleUrl: './home.component.css',
    templateUrl: './home.component.html',
    imports: [NotesListComponent]
})
export class HomeComponent {

}