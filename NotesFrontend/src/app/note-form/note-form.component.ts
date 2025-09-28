import { Component, inject } from '@angular/core';
import { ComboBoxComponent } from "../combobox/combobox.component";
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  selector: 'app-note-form',
  imports: [ComboBoxComponent, ReactiveFormsModule],
  templateUrl: './note-form.component.html',
  styleUrl: './note-form.component.css'
})
export class NoteFormComponent {
    private fb = inject(FormBuilder)
    options = ['important', 'bank', 'poems']

    noteForm = this.fb.group({
        'title': ['', [Validators.maxLength(150)]],
        'content': ['', [Validators.required]],
        'category': ['', [Validators.maxLength(30)]],
        'categoryColor': ['#000']
    })

    get contentControl() {
        return this.noteForm.controls.content
    }

    onSubmit() {
        if(this.noteForm.valid) {
            
        }
    }

}
