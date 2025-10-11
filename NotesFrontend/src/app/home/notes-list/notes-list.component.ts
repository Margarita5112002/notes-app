import { Component, computed, inject, signal } from "@angular/core";
import { NoteService } from "../../services/note.service";
import { toSignal } from "@angular/core/rxjs-interop";
import { AsyncPipe, DatePipe, NgIf } from "@angular/common";
import { Router } from "@angular/router";
import { ImageService } from "../../services/image.service";
import { MatIconModule } from '@angular/material/icon';
import { CategoryChipComponent } from "../../shared/category-chip/category-chip.component";

@Component({
    selector: 'app-notes-list',
    templateUrl: './notes-list.component.html',
    styleUrl: './notes-list.component.css',
    imports: [DatePipe, AsyncPipe, NgIf, MatIconModule, CategoryChipComponent]
})
export class NotesListComponent {
    private router = inject(Router)
    private noteService = inject(NoteService)
    private imageService = inject(ImageService)

    allNotes = toSignal(this.noteService.notes, {
        initialValue: []
    })
    foundNotes = toSignal(this.noteService.foundNotes, {
        initialValue: []
    })
    canGetMoreNotes = toSignal(this.noteService.canGetMoreNotes)
    searching = signal(false)
    notes = computed(() => {
        if (this.searching()) return this.foundNotes()
        else return this.allNotes()
    })
    emptyNotes = computed(() => this.notes().length == 0)
    loadingNotes = toSignal(this.noteService.loadingRead, {
        initialValue: true
    })

    formatTitle(title: string | null, content: string) {
        if (title != null) return title

        const i = content.indexOf(".")
        if (i < 150 && i > 0) return content.substring(0, i)
        const j = content.indexOf("\n")
        if (j < 150 && j > 0) return content.substring(0, j)
        return content.substring(0, 150)
    }

    getImage(imagePath: string) {
        return this.imageService.getImage(imagePath)
    }

    loadMoreNotes() {
        this.noteService.loadMoreNotes().subscribe()
    }

    createNewNote() {
        this.router.navigate(['/', 'new-note'])
    }

    onSearchQueryChange(event: Event) {
        const target = event.target as HTMLInputElement
        const val = target.value
        if (val.length > 0) {
            this.noteService.searchNotes(val).subscribe()
            this.searching.set(true)
        } else {
            this.searching.set(false)
        }

    }

    onDeleteNote(id: string) {
        if (confirm("are you really want to delete this note?"))
            this.noteService.deleteNote(id).subscribe()
    }

    onEditNote(id: string) {
        this.router.navigate(['/', 'edit-note', id])
    }

    onViewNote(id: string) {
        this.router.navigate(['/', 'note', id])
    }

}