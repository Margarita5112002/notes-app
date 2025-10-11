import { Component, inject, input, ViewChild } from "@angular/core";
import { NoteFormComponent, NoteSubmitted } from "../note-form/note-form.component";
import { Note, NoteService } from "../services/note.service";
import { CategoryService } from "../services/category.service";
import { toSignal } from "@angular/core/rxjs-interop";

@Component({
    selector: 'app-edit-note-form',
    templateUrl: './edit-note-form.component.html',
    styleUrl: './edit-note-form.component.css',
    imports: [NoteFormComponent]
})
export class EditNoteFormComponent {
    private noteService = inject(NoteService)
    private categoryService = inject(CategoryService)
    @ViewChild(NoteFormComponent) noteForm!: NoteFormComponent

    note = input.required<Note>()

    loading = toSignal(this.noteService.loadingCreate, {
        initialValue: false
    })

    onSubmitNote(updatednote: NoteSubmitted) {
        const req = { ...updatednote, id: this.note().id }
        const createNewCategory = req.categoryName && req.categoryName.length > 0

        this.noteService.update(req)?.subscribe({
            next: (data) => {
                alert('note saved')
                if (createNewCategory && data.category != null) {
                    this.categoryService.addCategory(data.category)
                }
            },
            error: (error) => {
                console.log('error creating note', error)
            }
        })
    }

}