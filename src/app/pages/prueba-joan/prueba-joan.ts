import { Component, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProgresoService } from '../../services/progreso';
import { ValidadorService } from '../../services/validador';
import gsap from 'gsap';

@Component({
  selector: 'app-prueba-joan',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './prueba-joan.html',
  styleUrls: ['./prueba-joan.css']
})
export class PruebaJoan implements AfterViewInit {
  fase: 'intro' | 'reto' = 'intro';

  mensajeCifrado = '';
  letrasCifradas: string[] = [];
  alfabeto = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

  // Cableado histórico de rotores Enigma I y Reflector B
  private readonly rotores = [
    'EKMFLGDQVZNTOWYHXUSPAIBRCJ', // Rotor I (izquierdo)
    'AJDKSIRUXBLHWTMCQGZNPYFVOE', // Rotor II (central)
    'BDFHJLCPRTXVZNYEIWGAKMUSQO'  // Rotor III (derecho - avanza 1 paso por letra)
  ];
  private readonly reflectorB = 'YRUHQSLDPXNGOKMIEBFZCWVJAT';

  // Posiciones de los rotores configuradas por el jugador (empieza en A - L - K para que deduzca la 'C')
  posicionesRotores = [2, 11, 0]; 

  ngOnInit(): void {
    const palabraObjetivo = 'MENTES';
    const claveInicial = [2, 11, 10]; 
    const cifradas: string[] = [];

    for (let i = 0; i < palabraObjetivo.length; i++) {
      const pos = [...claveInicial];
      for (let s = 0; s <= i; s++) {
        pos[2] = (pos[2] + 1) % 26;
        if (pos[2] === 0) {
          pos[1] = (pos[1] + 1) % 26;
          if (pos[1] === 0) pos[0] = (pos[0] + 1) % 26;
        }
      }

      let c = palabraObjetivo.charCodeAt(i) - 65;
      for (let r = 2; r >= 0; r--) {
        const p = pos[r];
        c = (this.rotores[r].charCodeAt((c + p) % 26) - 65 - p + 26) % 26;
      }
      c = this.reflectorB.charCodeAt(c) - 65;
      for (let r = 0; r <= 2; r++) {
        const p = pos[r];
        const inv = this.rotores[r].indexOf(String.fromCharCode(((c + p) % 26) + 65));
        c = (inv - p + 26) % 26;
      }
      cifradas.push(String.fromCharCode(c + 65));
    }

    this.letrasCifradas = cifradas;
    this.mensajeCifrado = cifradas.join('');
  }

  // Selector de qué letra del mensaje (índice 0..5) está probando ahora mismo
  indiceLetraActual = 4;

  // Pistas progresivas
  pistas = [
    'Pista 1: Con una sola letra puede haber coincidencias casuales, por eso Joan Clarke usaba palabras probables (cribs) de varias letras: sabemos que la quinta letra cifrada se descifra como E (Paso 5).',
    'Pista 2: Mantén fijos los rotores 1 y 2 (C - L) y ve cambiando el Rotor 3 hasta encontrar la posición donde el Paso 5 da E y las demás letras forman una palabra coherente en español.',
    'Pista 3: Deja los rotores fijos en esa clave y pulsa del Paso 1 al Paso 6 para leer las 6 letras descifradas. Esa es la palabra que debes introducir para superar la prueba.'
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

  moverRotor(indiceRotor: number, delta: number): void {
    this.posicionesRotores[indiceRotor] =
      (this.posicionesRotores[indiceRotor] + delta + 26) % 26;
  }

  seleccionarPaso(indice: number): void {
    this.indiceLetraActual = indice;
  }

  // Calcula en tiempo real el recorrido de la letra del paso seleccionado (1..6)
  // sin descolocar la clave inicial elegida por el jugador
  get trazaActual(): {
    paso: number;
    rotoresEnPaso: string;
    entrada: string;
    trasIda: string;
    trasReflector: string;
    salida: string;
  } {
    const paso = this.indiceLetraActual + 1;
    const pos = [...this.posicionesRotores];

    // Avanzamos el rotor derecho 'paso' veces desde la clave inicial configurada
    for (let s = 0; s < paso; s++) {
      pos[2] = (pos[2] + 1) % 26;
      if (pos[2] === 0) {
        pos[1] = (pos[1] + 1) % 26;
        if (pos[1] === 0) {
          pos[0] = (pos[0] + 1) % 26;
        }
      }
    }

    const entrada = this.letrasCifradas[this.indiceLetraActual];
    let c = entrada.charCodeAt(0) - 65;

    // Ida por los 3 rotores
    for (let r = 2; r >= 0; r--) {
      const p = pos[r];
      const ent = (c + p) % 26;
      const cable = this.rotores[r].charCodeAt(ent) - 65;
      c = (cable - p + 26) % 26;
    }
    const trasIda = String.fromCharCode(c + 65);

    // Reflector
    c = this.reflectorB.charCodeAt(c) - 65;
    const trasReflector = String.fromCharCode(c + 65);

    // Vuelta inversa por los 3 rotores
    for (let r = 0; r <= 2; r++) {
      const p = pos[r];
      const ent = (c + p) % 26;
      const inv = this.rotores[r].indexOf(String.fromCharCode(ent + 65));
      c = (inv - p + 26) % 26;
    }
    const salida = String.fromCharCode(c + 65);

    return {
      paso,
      rotoresEnPaso: `${this.alfabeto[pos[0]]}-${this.alfabeto[pos[1]]}-${this.alfabeto[pos[2]]}`,
      entrada,
      trasIda,
      trasReflector,
      salida
    };
  }

  pedirPista(): void {
    if (this.pistasDesbloqueadas < this.pistas.length) {
      this.pistasDesbloqueadas++;
    }
  }

  comprobarRespuesta(): void {
    const esCorrecta = this.validador.verificarRespuesta(5, this.respuestaUsuario);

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
      this.mensajeError =
        'Palabra incorrecta. Ajusta el Rotor 3 hasta que el Paso 5 dé E y la palabra completa tenga sentido.';
      this.cdr.detectChanges();
      gsap.fromTo('.error-msg', { x: -8 }, { x: 0, duration: 0.3, ease: 'elastic.out(1, 0.3)' });
    }
  }

  irASiguientePrueba(): void {
    const fragmento = this.respuestaUsuario.trim().toUpperCase() || 'FRAGMENTO 5';

    this.progreso.completarNivel(5, fragmento);

    gsap.to('.page-container', {
      opacity: 0,
      duration: 0.5,
      onComplete: () => {
        this.router.navigate(['/mapa']);
      }
    });
  }
}