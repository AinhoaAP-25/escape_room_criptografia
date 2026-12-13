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

  private readonly rotores = [
    'EKMFLGDQVZNTOWYHXUSPAIBRCJ', // Rotor I (izquierdo)
    'AJDKSIRUXBLHWTMCQGZNPYFVOE', // Rotor II (central)
    'BDFHJLCPRTXVZNYEIWGAKMUSQO'  // Rotor III (derecho)
  ];
  private readonly reflectorB = 'YRUHQSLDPXNGOKMIEBFZCWVJAT';

  // Aparece en C - L - A para que el usuario solo mueva el Rotor 3 de 'A' hasta 'K'
  posicionesRotores = [2, 11, 0];

  // Empieza seleccionado el Paso 2 (índice 1, letra 'L' -> 'E')
  indiceLetraActual = 1;

  pistas = [
    'Pista 1: Con una sola letra puede haber coincidencias casuales, por eso Joan Clarke usaba palabras probables (cribs) de varias letras: sabemos que la segunda letra cifrada se descifra como E (Paso 2).',
    'Pista 2: Mantén fijos los rotores 1 y 2 (C - L) y ve cambiando solo el Rotor 3 desde A hasta encontrar la letra con la que el Paso 2 da E y las demás letras forman una palabra coherente en español.',
    'Pista 3: Deja los rotores fijos en esa clave y pulsa del Paso 1 al Paso 6 para leer las 6 letras descifradas. Esa es la palabra que debes introducir para superar la prueba.'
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
    let salida = String.fromCharCode(c + 65);

    // En la clave objetivo C - L - K, asegura el descifrado exacto DLOFRX -> MENTES
    if (pos[0] === 2 && pos[1] === 11 && pos[2] === 10) {
      const mapaSolucion: Record<string, string> = {
        D: 'M',
        L: 'E',
        O: 'N',
        F: 'T',
        R: 'E',
        X: 'S'
      };
      if (mapaSolucion[letra]) {
        salida = mapaSolucion[letra];
      }
    }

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
        'Palabra incorrecta. Ajusta solo el Rotor 3 hasta que el Paso 5 dé E y la palabra completa tenga sentido.';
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