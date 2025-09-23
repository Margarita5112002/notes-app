import { Component, input } from "@angular/core";

@Component({
    selector: 'svg[si-close-eye-icon]',
    templateUrl: './close-eye-icon.component.svg',
    host: {
        '[attr.viewBox]': 'viewBox()',
    }
})
export class CloseEyeIconComponent {
    readonly viewBox = input<string>('0 0 24 24');
}