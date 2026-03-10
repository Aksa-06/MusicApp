import { Directive, ElementRef, Input, OnChanges, Renderer2 } from '@angular/core';

// Custom directive: highlights the currently playing song row
@Directive({
  selector: '[appHighlightPlaying]',
  standalone: true
})
export class HighlightPlayingDirective implements OnChanges {
  @Input('appHighlightPlaying') isPlaying = false;

  constructor(private el: ElementRef, private renderer: Renderer2) {}

  ngOnChanges(): void {
    const el = this.el.nativeElement;
    if (this.isPlaying) {
      this.renderer.addClass(el, 'playing-row');
      this.renderer.setStyle(el, 'border-left', '3px solid var(--accent)');
    } else {
      this.renderer.removeClass(el, 'playing-row');
      this.renderer.removeStyle(el, 'border-left');
    }
  }
}
