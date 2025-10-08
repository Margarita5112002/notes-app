import { Component, input } from "@angular/core";
import { Category } from "../../services/category.service";

@Component({
    selector: 'app-category-chip',
    templateUrl: './category-chip.component.html',
    styleUrl: './category-chip.component.css'
})
export class CategoryChipComponent {
    category = input<Category | undefined>(undefined)
}