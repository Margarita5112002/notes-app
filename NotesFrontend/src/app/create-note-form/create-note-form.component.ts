import { Component, inject, ViewChild } from "@angular/core";
import { NoteFormComponent, NoteSubmitted } from "../note-form/note-form.component";
import { CreateNoteRequest, NoteService } from "../services/note.service";
import { CategoryService } from "../services/category.service";
import { toSignal } from "@angular/core/rxjs-interop";

@Component({
    selector: 'app-create-note-form',
    templateUrl: './create-note-form.component.html',
    styleUrl: './create-note-form.component.css',
    imports: [NoteFormComponent]
})
export class CreateNoteFormComponent {
    private noteService = inject(NoteService)
    private categoryService = inject(CategoryService)
    @ViewChild(NoteFormComponent) noteForm!: NoteFormComponent

    loading = toSignal(this.noteService.loadingCreate, {
        initialValue: false
    })
    
    onSubmitNote(note: NoteSubmitted) {
        const newnote: CreateNoteRequest = {
            title: note.title,
            content: note.content,
            categoryId: note.categoryId,
            categoryName: note.categoryName,
            categoryColor: note.categoryColor,
            image: note.changeImage,
            isPrivate: note.isPrivate
        }
        const createNewCategory = note.categoryName && note.categoryName.length > 0
        
        this.noteService.create(newnote)?.subscribe({
            next: (note) => {
                alert('note saved')
                this.noteForm.resetForm()
                if (createNewCategory && note.category != null) {
                    this.categoryService.addCategory(note.category)
                }
            },
            error: (error) => {
                console.log('error creating note', error)
            }
        })
    }

}