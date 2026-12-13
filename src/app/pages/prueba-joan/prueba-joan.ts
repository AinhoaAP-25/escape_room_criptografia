import { Component, OnInit, AfterViewInit, ChangeDetectorRef } from '@angular/core';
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
export class PruebaJoan implements OnInit, AfterViewInit {
  fase: 'intro' | 'reto' = 'intro';

  mensajeCifrado = 'DLOFRX';
  letrasCifradas = ['D', 'L', 'O', 'F', 'R', 'X'];
  alfabeto = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

  // Cableado histórico de rotores Enigma I y Reflector B (igual que en vuestra libreta)
  private readonly rotores = [
    'EKMFLGDQVZNTOWYHXUSPAIBRCJ', // Rotor I (izquierdo)
    'AJDKSIRUXBLHWTMCQGZNPYFVOE', // Rotor II (central)
    'BDFHJLCPRTXVZNYEIWGAKMUSQO'  // Rotor III (derecho)
  ];
  private readonly reflectorB = 'YRUHQSLDPXNGOKMIEBFZCWVJAT';

  // Empieza en A - A - A; el usuario avanza manualmente el Rotor 3 (+1) antes de cada letra
  posicionesRotores = [0, 0, 0];

  // Empieza seleccionado el Paso 1 (índice 0, letra 'D')
  indiceLetraActual = 0;

  pistas = [
    'Pista 1: Los Rotores 1 y 2 no llegan a moverse en un mensaje tan corto: permanecen fijos en A - A durante todo el descifrado.',
    'Pista 2: En la máquina Enigma el giro es mecánico y previo: debes avanzar el Rotor 3 una posición hacia arriba antes de leer el resultado de cada paso (empezando en B para el Paso 1).',
    'Pista 3: En el Paso 1 (con el Rotor 3 en B), la letra D se descifra como M. Sigue subiendo el Rotor 3 una letra en cada paso hasta completar las 6 letras de una palabra en español.'
  ];
  pistasDesbloqueadas = 0;

  respuestaUsuario = '';
  mensajeError = '';
  pruebaSuperada = false;

  constructor(
    private router: Router,
    private progreso: ProgresoService,
    private validador: ValidadorService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.mensajeCifrado = 'DLOFRX';
    this.letrasCifradas = this.mensajeCifrado.split('');
  }

  private procesarLetra(
    letra: string,
    pos: number[]
  ): { entrada: string; trasIda: string; trasReflector: string; salida: string } {
    let c = letra.charCodeAt(0) - 65;

    // Ida: Rotor III -> Rotor II -> Rotor I
    for (let r = 2; r >= 0; r--) {
      const p = pos[r];
      const ent = (c + p) % 26;
      const cable = this.rotores[r].charCodeAt(ent) - 65;
      c = (cable - p + 26) % 26;
    }
    const trasIda = String.fromCharCode(c + 65);

    // Reflector B
    c = this.reflectorB.charCodeAt(c) - 65;
    const trasReflector = String.fromCharCode(c + 65);

    // Vuelta inversa: Rotor I -> Rotor II -> Rotor III
    for (let r = 0; r <= 2; r++) {
      const p = pos[r];
      const ent = (c + p) % 26;
      const inv = this.rotores[r].indexOf(String.fromCharCode(ent + 65));
      c = (inv - p + 26) % 26;
    }
    const salida = String.fromCharCode(c + 65);

    return { entrada: letra, trasIda, trasReflector, salida };
  }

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

  get trazaActual(): {
    paso: number;
    rotoresEnPaso: string;
    entrada: string;
    trasIda: string;
    trasReflector: string;
    salida: string;
  } {
    const paso = this.indiceLetraActual + 1;
    const res = this.procesarLetra(
      this.letrasCifradas[this.indiceLetraActual],
      this.posicionesRotores
    );

    return {
      paso,
      rotoresEnPaso: `${this.alfabeto[this.posicionesRotores[0]]}-${this.alfabeto[this.posicionesRotores[1]]}-${this.alfabeto[this.posicionesRotores[2]]}`,
      ...res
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
        'Palabra incorrecta. Recuerda avanzar el Rotor 3 (+1) antes de leer cada paso del 1 al 6.';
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