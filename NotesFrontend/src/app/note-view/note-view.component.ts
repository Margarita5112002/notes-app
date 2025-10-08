import { Component, computed, inject, input } from "@angular/core";
import { Note } from "../services/note.service";
import { AsyncPipe, DatePipe } from "@angular/common";
import { CategoryChipComponent } from "../shared/category-chip/category-chip.component";
import { ImageService } from "../services/image.service";

@Component({
    selector: 'app-note-view',
    templateUrl: './note-view.component.html',
    styleUrl: './note-view.component.css',
    imports: [DatePipe, AsyncPipe, CategoryChipComponent]
})
export class NoteViewComponent {
    imageService = inject(ImageService)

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
                if(i < 150) return p.substring(0, i)
                return p.substring(0, 150)
            }
        }
        return "No title"
    })

    getImage(path: string) {
        return this.imageService.getImage(path)
    }

}