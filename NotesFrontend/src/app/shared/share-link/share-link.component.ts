import { Component, input } from "@angular/core";
import { MatIconModule } from "@angular/material/icon";


@Component({
    selector: 'app-share-note',
    templateUrl: './share-link.component.html',
    styleUrl: './share-link.component.css',
    imports: [MatIconModule],
})
export class ShareLinkComponent {
    link = input('')

    onClick() {
        navigator.clipboard.writeText(this.link())
        /*navigator.permissions.query({
            name: "clipboard-write"
        }).then((result) => {
            if(result.state == "granted" || result.state == "prompt") {
                navigator.clipboard.writeText(this.link())
            }
        })*/
    }
}