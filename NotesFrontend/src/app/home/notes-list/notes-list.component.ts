import { Component, inject } from "@angular/core";
import { NoteService } from "../../services/note.service";
import { toSignal } from "@angular/core/rxjs-interop";
import { DatePipe } from "@angular/common";
import { Router } from "@angular/router";

@Component({
    selector: 'app-notes-list',
    templateUrl: './notes-list.component.html',
    styleUrl: './notes-list.component.css',
    imports: [DatePipe]
})
export class NotesListComponent {
    private router = inject(Router)
    private noteService = inject(NoteService)

    notes = toSignal(this.noteService.notes, {
        initialValue: []
    })
    canGetMoreNotes = toSignal(this.noteService.canGetMoreNotes)

    loadMoreNotes() {
        this.noteService.loadMoreNotes().subscribe()
    }

    createNewNote() {
        this.router.navigate(['/', 'new-note'])
    }

}