import { Component, inject } from "@angular/core";
import { NoteService } from "../../services/note.service";
import { toSignal } from "@angular/core/rxjs-interop";
import { AsyncPipe, DatePipe, NgIf, NgOptimizedImage } from "@angular/common";
import { Router } from "@angular/router";
import { ImageService } from "../../services/image.service";

@Component({
    selector: 'app-notes-list',
    templateUrl: './notes-list.component.html',
    styleUrl: './notes-list.component.css',
    imports: [DatePipe, AsyncPipe, NgIf]
})
export class NotesListComponent {
    private router = inject(Router)
    private noteService = inject(NoteService)
    private imageService = inject(ImageService)

    notes = toSignal(this.noteService.notes, {
        initialValue: []
    })
    canGetMoreNotes = toSignal(this.noteService.canGetMoreNotes)

    getImage(imagePath: string) {
        return this.imageService.getImage(imagePath)
    }

    loadMoreNotes() {
        this.noteService.loadMoreNotes().subscribe()
    }

    createNewNote() {
        this.router.navigate(['/', 'new-note'])
    }

}