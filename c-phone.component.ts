import { isPlatformBrowser } from '@angular/common';
import {
  AfterViewInit,
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  ElementRef,
  Inject,
  PLATFORM_ID,
  Renderer2,
} from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-c-phone',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './c-phone.component.html',
  styleUrl: './c-phone.component.css',
  // Necesario para usar el custom element <model-viewer> sin que Angular tire error
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class CPhoneComponent implements AfterViewInit {
  // Evita inyectar el script del visor más de una vez si se navega y se vuelve
  private static modelViewerLoaded = false;

  constructor(
    private renderer: Renderer2,
    private host: ElementRef<HTMLElement>,
    @Inject(PLATFORM_ID) private platformId: Object,
  ) {}

  ngAfterViewInit(): void {
    // Todo lo del DOM/navegador sólo corre en el browser (seguro para SSR/prerender)
    if (!isPlatformBrowser(this.platformId)) return;

    this.loadModelViewer();
    this.setupScrollReveal();
  }

  /** Carga el web component <model-viewer> desde el CDN oficial. */
  private loadModelViewer(): void {
    if (CPhoneComponent.modelViewerLoaded) return;

    const script = this.renderer.createElement('script');
    script.type = 'module';
    script.src = 'https://unpkg.com/@google/model-viewer/dist/model-viewer.min.js';
    this.renderer.appendChild(document.body, script);

    CPhoneComponent.modelViewerLoaded = true;
  }

  /** Aparición suave de las secciones al hacer scroll. */
  private setupScrollReveal(): void {
    const items = this.host.nativeElement.querySelectorAll('.reveal');
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    // Si el usuario pide menos movimiento o no hay soporte, mostramos todo directo
    if (prefersReduced || !('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -10% 0px' },
    );

    items.forEach((el) => observer.observe(el));
  }
}
