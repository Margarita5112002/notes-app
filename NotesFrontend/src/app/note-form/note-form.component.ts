import { Component, computed, inject } from '@angular/core';
import { ComboBoxComponent } from "../combobox/combobox.component";
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CategoryService } from '../services/category.service';
import { toSignal } from '@angular/core/rxjs-interop';
import { CreateNoteRequest, NoteService } from '../services/note.service';
import { Router } from '@angular/router';

@Component({
    selector: 'app-note-form',
    imports: [ComboBoxComponent, ReactiveFormsModule],
    templateUrl: './note-form.component.html',
    styleUrl: './note-form.component.css'
})
export class NoteFormComponent {
    private router = inject(Router)
    private readonly DEFAULT_COLOR = "#ffffff"
    private categoryService = inject(CategoryService)
    private noteService = inject(NoteService)
    private fb = inject(FormBuilder)

    noteForm = this.fb.group({
        'title': ['', [Validators.maxLength(150)]],
        'content': ['', [Validators.required]],
        'category': ['', [Validators.maxLength(30)]],
        'categoryColor': ['#000']
    })

    imageFile: File | undefined = undefined
    imagePreview: string | ArrayBuffer | null | undefined = null

    loading = toSignal(this.noteService.loadingCreate)

    categories = toSignal(this.categoryService.categories, {
        initialValue: []
    })

    options = computed(() => {
        return this.categories()?.map(c => c.name)
    })

    categoryName = toSignal(this.categoryControl.valueChanges, {
        initialValue: ''
    })

    selectedCategory = computed(() => {
        const filtered = this.categories()
            .filter(c => c.name == this.categoryName())
        if (filtered.length > 0) return filtered[0]
        return null
    })

    displayColor = computed(() => {
        const category = this.selectedCategory()
        if (category == null) return this.DEFAULT_COLOR
        return category.color
    })

    get contentControl() {
        return this.noteForm.controls.content
    }

    get categoryControl() {
        return this.noteForm.controls.category
    }

    onSubmit() {
        if (this.noteForm.invalid) return

        const newnote: CreateNoteRequest = {
            title: this.noteForm.value.title ?? null,
            content: this.noteForm.value.content ?? ''
        }
        const categoryChose = this.selectedCategory()
        const nameCategory = this.categoryName()
        let createNewCategory = false
        if(categoryChose != null) {
            newnote.categoryId = categoryChose.id
        } else if(nameCategory != null && nameCategory.length > 0) {
            newnote.categoryName = nameCategory
            newnote.categoryColor = this.noteForm.value.categoryColor ?? this.DEFAULT_COLOR
            createNewCategory = true
        }
        if(this.imageFile) {
            newnote.image = this.imageFile
        }

        this.noteService.create(newnote)?.subscribe({
            next: (note) => {
                alert('note saved')
                this.noteForm.reset()
                this.noteForm.controls
                    .categoryColor.setValue(this.DEFAULT_COLOR)
                this.imageFile = undefined
                this.imagePreview = null
                if(createNewCategory && note.category != null) {
                    this.categoryService.addCategory(note.category)
                }
            },
            error: (error) => {
                console.log('error creating note', error)
            }
        })

    }

    onCancel() {
        this.router.navigate(['/'])
    }

    onFileChange(event: Event) {
        const target = event.target as HTMLInputElement
        if(target.files) {
            const selectedFiles = Array.from(target.files)
            if (selectedFiles.length > 0) {
                this.handleFileUpload(selectedFiles[0])
            }
        }
    }

    isDragOver = false
    onDragOver(event: DragEvent) {
        event.preventDefault()
        this.isDragOver = true
    }

    onDragLeave(event: DragEvent) {
        event.preventDefault()
        this.isDragOver = false
    }

    onDrop(event: DragEvent) {
        event.preventDefault()
        const files = event.dataTransfer?.files
        if(files && files.length > 0) {
            this.handleFileUpload(files[0])
        }
        this.isDragOver = false
    }

    private handleFileUpload(file: File) {
        this.imageFile = file
        const reader = new FileReader()
        reader.onload = (e) => {
            this.imagePreview = e.target?.result
        }
        reader.readAsDataURL(file)
    }

}
