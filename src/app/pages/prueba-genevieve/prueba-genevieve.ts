import { Component, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProgresoService } from '../../services/progreso';
import { ValidadorService } from '../../services/validador';
import gsap from 'gsap';

@Component({
  selector: 'app-prueba-genevieve',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './prueba-genevieve.html',
  styleUrls: ['./prueba-genevieve.css']
})
export class PruebaGenevieve implements AfterViewInit {
  fase: 'intro' | 'reto' = 'intro';

  // Datos del reto de Cifrado Afín
  mensajeCifrado = 'NQ';
  alfabeto = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  claveA = 7;
  claveB = 3;

  // Herramienta interactiva de aritmética modular
  inversoProbado = 1;
  letraSeleccionada = 13; // Por defecto 'N' (valor 13)

  // Pistas progresivas
  pistas = [
    'Pista 1: Para descifrar un cifrado afín necesitas invertir la fórmula E(x) = (7x + 3) mod 26. Busca primero el inverso modular de 7 en módulo 26, es decir, un número k tal que (7 · k) mod 26 = 1.',
    'Pista 2: Prueba a multiplicar 7 por los números impares (entre 3 y 25) y quédate con aquel cuyo resultado al dividirlo entre 26 deje resto 1. Ese número será el factor multiplicador de tu fórmula inversa D(y) = k · (y - 3) mod 26.',
    'Pista 3: Al calcular D(y) = 15 · (y - 3) mod 26, asegúrate de trabajar siempre con el resto positivo entre 0 y 25 (si el número es negativo, súmale 26; si pasa de 25, quédate con el resto de dividir entre 26).'
  ];
  pistasDesbloqueadas = 0;

  // Validación
  respuestaUsuario = '';
  mensajeError = '';
  pruebaSuperada = false;

  constructor(
    private router: Router,
    private progreso: ProgresoService,
    private validador: ValidadorService,
    private cdr: ChangeDetectorRef
  ) {}

  ngAfterViewInit(): void {
    gsap.from('.anim-in', {
      y: 25,
      opacity: 0,
      duration: 0.8,
      stagger: 0.15,
      ease: 'power3.out'
    });
  }

  pasarAlReto(): void {
    gsap.to('.dossier-card', {
      opacity: 0,
      y: -20,
      duration: 0.4,
      onComplete: () => {
        this.fase = 'reto';
        this.cdr.detectChanges();

        gsap.from('.reto-anim', {
          y: 20,
          opacity: 0,
          duration: 0.7,
          stagger: 0.12,
          ease: 'power2.out'
        });
      }
    });
  }

  // Cálculos en tiempo real para la herramienta de ayuda modular
  get productoModular(): number {
    return (this.claveA * this.inversoProbado) % 26;
  }

  get resultadoDescifradoLetra(): number {
    const raw = this.inversoProbado * (this.letraSeleccionada - this.claveB);
    return ((raw % 26) + 26) % 26;
  }

  pedirPista(): void {
    if (this.pistasDesbloqueadas < this.pistas.length) {
      this.pistasDesbloqueadas++;
    }
  }

  comprobarRespuesta(): void {
    const esCorrecta = this.validador.verificarRespuesta(3, this.respuestaUsuario);

    if (esCorrecta) {
      this.mensajeError = '';
      this.pruebaSuperada = true;
      this.cdr.detectChanges();

      gsap.from('.success-banner', {
        scale: 0.9,
        opacity: 0,
        duration: 0.5,
        ease: 'back.out(1.5)'
      });
    } else {
      this.mensajeError = 'El código introducido no es correcto. Calcula D(y) = a⁻¹(y - 3) mod 26 y traduce los números a letras.';
      this.cdr.detectChanges();
      gsap.fromTo('.error-msg', { x: -8 }, { x: 0, duration: 0.3, ease: 'elastic.out(1, 0.3)' });
    }
  }

  irASiguientePrueba(): void {
    const fragmento = this.respuestaUsuario.trim().toUpperCase() || 'FRAGMENTO 3';

    this.progreso.completarNivel(3, fragmento);

    gsap.to('.page-container', {
      opacity: 0,
      duration: 0.5,
      onComplete: () => {
        this.router.navigate(['/mapa']);
      }
    });
  }
}