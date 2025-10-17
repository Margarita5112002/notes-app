import { Component, computed, inject, input, OnDestroy, output } from '@angular/core';
import { ComboBoxComponent } from "../shared/combobox/combobox.component";
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CategoryService } from '../services/category.service';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Note } from '../services/note.service';
import { Router } from '@angular/router';
import { ImageService } from '../services/image.service';
import { Subject, takeUntil } from 'rxjs';
import { ToggleVisibilityComponent } from "../shared/toggle-visibility/toggle-visibility.component";

@Component({
    selector: 'app-note-form',
    imports: [ComboBoxComponent, ReactiveFormsModule, ToggleVisibilityComponent],
    templateUrl: './note-form.component.html',
    styleUrl: './note-form.component.css'
})
export class NoteFormComponent implements OnDestroy{
    private router = inject(Router)
    private readonly DEFAULT_COLOR = "#ffffff"
    private categoryService = inject(CategoryService)
    private imageService = inject(ImageService)
    private fb = inject(FormBuilder)

    targetNote = input<Note>()
    onSubmitEvent = output<NoteSubmitted>()
    loading = input(false)
    destroy$ = new Subject<void>()

    noteForm = this.fb.group({
        'title': [this.targetNote()?.title ?? '', [Validators.maxLength(150)]],
        'content': [this.targetNote()?.content ?? '', [Validators.required]],
        'category': [this.targetNote()?.category?.name ?? '', [Validators.maxLength(30)]],
        'categoryColor': [this.targetNote()?.category?.color ?? this.DEFAULT_COLOR],
        'isPrivate': [true, []]
    })

    imageFile: File | undefined = undefined
    imagePreview: string | ArrayBuffer | null | undefined = null
    deleteImage: boolean = false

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

    constructor() {
        toObservable(this.targetNote)
        .pipe(takeUntil(this.destroy$))
        .subscribe(note => {
            if (!note) return null

            if (note.imagePath && note.imagePath.length > 0) {
                this.imageService.getImage(note.imagePath)?.subscribe({
                    next: data => {
                        if (!data.loading && !data.error) {
                            this.imagePreview = data.imageUrl
                        }
                    }
                })
            }

            this.noteForm.controls.title.setValue(note.title)
            this.noteForm.controls.content.setValue(note.content)
            this.noteForm.controls.category.setValue(note.category?.name ?? null)
            this.noteForm.controls.categoryColor.setValue(note.category?.color ?? this.DEFAULT_COLOR)
            this.noteForm.controls.isPrivate.setValue(note.isPrivate)
            return null
        })
    }

    ngOnDestroy(): void {
        this.destroy$.next()
        this.destroy$.complete()
    }

    resetForm() {
        this.noteForm.reset()
        this.noteForm.controls
            .categoryColor.setValue(this.DEFAULT_COLOR)
        this.noteForm.controls.isPrivate.setValue(true)
        this.imageFile = undefined
        this.imagePreview = null
    }

    onSubmit() {
        if (this.noteForm.invalid) return

        const newnote: NoteSubmitted = {
            title: this.noteForm.value.title ?? null,
            content: this.noteForm.value.content ?? '',
            deleteImage: this.deleteImage,
            isPrivate: this.noteForm.value.isPrivate ?? false
        }
        const categoryChose = this.selectedCategory()
        const nameCategory = this.categoryName()
        if (categoryChose != null) {
            newnote.categoryId = categoryChose.id
        } else if (nameCategory != null && nameCategory.length > 0) {
            newnote.categoryName = nameCategory
            newnote.categoryColor = this.noteForm.value.categoryColor ?? this.DEFAULT_COLOR
        }
        
        if (this.imageFile) {
            newnote.changeImage = this.imageFile
        }

        this.onSubmitEvent.emit(newnote)
    }

    onCancel() {
        this.router.navigate(['/'])
    }

    onClearImage() {
        this.deleteImage = true
        this.imageFile = undefined
        this.imagePreview = null
    }

    onFileChange(event: Event) {
        const target = event.target as HTMLInputElement
        if (target.files) {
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
        if (files && files.length > 0) {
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

export interface NoteSubmitted {
    title: string | null,
    content: string,
    categoryId?: string,
    categoryName?: string,
    categoryColor?: string,
    changeImage?: File,
    deleteImage: boolean,
    isPrivate: boolean
}
