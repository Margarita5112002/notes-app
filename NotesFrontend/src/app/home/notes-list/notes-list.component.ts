import { Component, computed, inject } from "@angular/core";
import { NoteService } from "../../services/note.service";
import { toSignal } from "@angular/core/rxjs-interop";
import { AsyncPipe, DatePipe, NgIf } from "@angular/common";
import { Router } from "@angular/router";
import { ImageService } from "../../services/image.service";
import { MatIconModule } from '@angular/material/icon';
import { CategoryChipComponent } from "../../shared/category-chip/category-chip.component";
import { ComboBoxComponent } from "../../combobox/combobox.component";
import { CategoryService } from "../../services/category.service";
import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { combineLatest, debounce, debounceTime, distinctUntilChanged, startWith, switchMap } from "rxjs";

@Component({
    selector: 'app-notes-list',
    templateUrl: './notes-list.component.html',
    styleUrl: './notes-list.component.css',
    imports: [
        DatePipe,
        AsyncPipe,
        NgIf, MatIconModule, CategoryChipComponent, ComboBoxComponent,
        ReactiveFormsModule
    ]
})
export class NotesListComponent {
    private router = inject(Router)
    private noteService = inject(NoteService)
    private imageService = inject(ImageService)
    private categoryService = inject(CategoryService)

    private allNotes = toSignal(this.noteService.notes, {
        initialValue: []
    })
    private foundNotes = toSignal(this.noteService.foundNotes, {
        initialValue: []
    })
    canGetMoreNotes = toSignal(this.noteService.canGetMoreNotes)
    notes = computed(() => {
        if (this.searching()) return this.foundNotes()
        else return this.allNotes()
    })
    emptyNotes = computed(() => this.notes().length == 0)
    loadingNotes = toSignal(this.noteService.loadingRead, {
        initialValue: true
    })

    private categories = toSignal(this.categoryService.categories, {
        initialValue: []
    })
    private readonly NO_CATEGORY = "No Category"
    categoriesNames = computed(() => [this.NO_CATEGORY, ...this.categories().map(c => c.name)])

    searchControl = new FormControl('')
    searchQuery = toSignal(this.searchControl.valueChanges, {
        initialValue: ''
    })
    categoryControl = new FormControl('')
    category = toSignal(this.categoryControl.valueChanges, {
        initialValue: ''
    })
    searching = computed(() => {
        const c = this.category()
        const q = this.searchQuery()
        return (c != null && c.length > 0) || (q != null && q.length > 0)
    })
    searchParams = combineLatest([
        this.categoryControl.valueChanges.pipe(startWith('')),
        this.searchControl.valueChanges.pipe(startWith(''))
    ]).pipe(
        debounceTime(400),
        distinctUntilChanged((prev, curr) => 
            prev[0] == curr[0] && curr[1] == prev[1]
        ),
        switchMap(([category, search]) => {
            console.log(category, search, "search")
            const noCategory = category == this.NO_CATEGORY
            return this.noteService.searchNotes(search, category, noCategory)
        })
    )
    .subscribe()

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

    onSearchParamsChange(params: [string | null, string | null]) {
        const [category, search] = params
        console.log(category, search, "search")
        const noCategory = category == this.NO_CATEGORY
        this.noteService
            .searchNotes(search, category, noCategory)
            .subscribe()
    }

    /*onSearchQueryChange(event: Event) {
        const target = event.target as HTMLInputElement
        const val = target.value
        if (val.length > 0) {
            this.noteService.searchNotes(val).subscribe()
        }
    }

    onChangeCategory(event: Event) {
        const target = event.target as HTMLInputElement
        const category = target.value == this.NO_CATEGORY ? null : target.value
        if (category != null && category.length == 0) return;
        this.noteService
            .searchNotesByCategory(category)
            .subscribe()
        console.log("category changes", event)
    }*/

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