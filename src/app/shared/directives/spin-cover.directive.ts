import { Directive, ElementRef, Input, OnChanges, Renderer2 } from '@angular/core';

// Custom directive: spins album cover art when track is playing
@Directive({
  selector: '[appSpinCover]',
  standalone: true
})
export class SpinCoverDirective implements OnChanges {
  @Input('appSpinCover') isPlaying = false;

  constructor(private el: ElementRef, private renderer: Renderer2) {}

  ngOnChanges(): void {
    if (this.isPlaying) {
      this.renderer.addClass(this.el.nativeElement, 'spinning');
    } else {
      this.renderer.removeClass(this.el.nativeElement, 'spinning');
    }
  }
}
