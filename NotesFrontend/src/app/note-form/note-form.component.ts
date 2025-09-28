import { Component, computed, inject } from '@angular/core';
import { ComboBoxComponent } from "../combobox/combobox.component";
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CategoryService } from '../services/category.service';
import { toSignal } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-note-form',
  imports: [ComboBoxComponent, ReactiveFormsModule],
  templateUrl: './note-form.component.html',
  styleUrl: './note-form.component.css'
})
export class NoteFormComponent {
    private categoryService = inject(CategoryService)
    private fb = inject(FormBuilder)

    categories = toSignal(this.categoryService.categories, {
        initialValue: []
    })

    options = computed(() => {
        return this.categories()?.map(c => c.name)
    })

    noteForm = this.fb.group({
        'title': ['', [Validators.maxLength(150)]],
        'content': ['', [Validators.required]],
        'category': ['', [Validators.maxLength(30)]],
        'categoryColor': ['#000']
    })

    selectedCategory = toSignal(this.categoryControl.valueChanges, {
        initialValue: ''
    })

    displayColor = computed(() => {
        const filtered = this.categories()
            .filter(c => c.name == this.selectedCategory())
        if(filtered.length>0) return filtered[0].color
        return "#ffffff"
    })

    get contentControl() {
        return this.noteForm.controls.content
    }

    get categoryControl() {
        return this.noteForm.controls.category
    }
    
    onSubmit() {
        if(this.noteForm.valid) {
            
        }
    }

}
