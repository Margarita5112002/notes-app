import { Component, input } from "@angular/core";

@Component({
    selector: 'svg[si-eye-icon]',
    templateUrl: './eye-icon.component.svg',
    host: {
        '[attr.viewBox]': 'viewBox()',
    }
})
export class EyeIconComponent {
    readonly viewBox = input<string>('0 0 24 24');
}