import { Component, computed, inject, input, OnInit, signal } from "@angular/core";
import { Note, NoteService } from "../services/note.service";
import { AsyncPipe, DatePipe } from "@angular/common";
import { CategoryChipComponent } from "../shared/category-chip/category-chip.component";
import { ImageService } from "../services/image.service";
import { MatIconModule } from "@angular/material/icon";
import { Router } from "@angular/router";
import { ToggleVisibilityComponent } from "../shared/toggle-visibility/toggle-visibility.component";
import { ShareLinkComponent } from "../shared/share-link/share-link.component";

@Component({
    selector: 'app-note-view',
    templateUrl: './note-view.component.html',
    styleUrl: './note-view.component.css',
    imports: [
        DatePipe, AsyncPipe, CategoryChipComponent, ShareLinkComponent,
        MatIconModule, ToggleVisibilityComponent]
})
export class NoteViewComponent implements OnInit {
    noteService = inject(NoteService)
    imageService = inject(ImageService)
    router = inject(Router)

    note = input.required<Note>()
    content = computed(() =>
        this.note().content.split("\n").map(p => p.trim()))
    title = computed(() => {
        const title = this.note().title
        const content = this.content()
        if (title != null) return title
        for (const p of content) {
            if (p.length > 0) {
                const i = p.indexOf(".")
                if (i < 150 && i > 0) return p.substring(0, i)
                return p.substring(0, 150)
            }
        }
        return "No title"
    })
    link = computed(() => `${window.location.origin}/note/${this.note().id}`)
    isPrivate = signal(true)

    ngOnInit(): void {
        console.log(this.note())
        this.isPrivate.set(this.note().isPrivate)
    }

    getImage(path: string) {
        return this.imageService.getImage(path)
    }

    onDeleteNote(id: string) {
        if (confirm("are you really want to delete this note?")) {
            this.noteService.deleteNote(id).subscribe({
                next: () => {
                    this.router.navigate(['/'])
                }
            })
        }
    }

    onEditNote(id: string) {
        this.router.navigate(['/', 'edit-note', id])
    }

    onToggleNoteVisibility(toggle: ToggleVisibilityComponent) {
        const newIsPrivate = toggle.isPrivate()
        if (newIsPrivate == this.isPrivate()) return;
        if (!newIsPrivate) {
            if (confirm("are you sure you want to make this note public?")) {
                return this.toggleVisibility(false)
            }
            toggle.writeValue(true)
            return;
        }
        this.toggleVisibility(true)
    }

    private toggleVisibility(isPrivate: boolean) {
        this.noteService.update({
            ...this.note(),
            deleteImage: false,
            isPrivate: isPrivate
        })?.subscribe({
            next: () => {
                console.log("note visibility change to", isPrivate)
                this.isPrivate.set(isPrivate)
            }
        })
    }

}