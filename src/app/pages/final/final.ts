import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ProgresoService } from '../../services/progreso';
import { ValidadorService } from '../../services/validador';
import gsap from 'gsap';

export interface PostItNota {
  id: number;
  archivo: string;
  palabra: string;
  rotacion: number;
}

interface CriptografaResumen {
  codigo: string;
  nombre: string;
  cifrado: string;
  palabra: string;
  hito: string;
}

@Component({
  selector: 'app-final',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './final.html',
  styleUrl: './final.css',
})
export class Final implements OnInit {
  postIts: PostItNota[] = [];
  huecos: (PostItNota | null)[] = [null, null, null, null, null];

  postItArrastrado: PostItNota | null = null;
  postItSeleccionado: PostItNota | null = null;

  mensajeError = '';
  misionCompletada = false;

  // Texto que hace efecto de descifrado letra a letra al ganar
  mensajeAnimado = '';

  // Expediente completo de las 5 mujeres
  expedientes: CriptografaResumen[] = [
    {
      codigo: '01',
      nombre: 'Agnes Meyer Driscoll',
      cifrado: 'Transposición Columnar',
      palabra: 'MENSAJE',
      hito: 'Rompió los códigos navales japoneses JN-25.'
    },
    {
      codigo: '02',
      nombre: 'Elizebeth Smith Friedman',
      cifrado: 'Sustitución César',
      palabra: 'CINCO',
      hito: 'Desmanteló redes de espionaje en la II Guerra Mundial.'
    },
    {
      codigo: '03',
      nombre: 'Genevieve Grotjan Feinstein',
      cifrado: 'Cifrado Afín (Mod 26)',
      palabra: 'UN',
      hito: 'Descubrió el patrón clave de la máquina diplomática PURPLE.'
    },
    {
      codigo: '04',
      nombre: 'Mavis Batey',
      cifrado: 'Cifrado de Vigenère',
      palabra: 'PROTEGEN',
      hito: 'Descifró mensajes navales italianos clave en Bletchley Park.'
    },
    {
      codigo: '05',
      nombre: 'Joan Clarke',
      cifrado: 'Máquina Enigma (Hut 8)',
      palabra: 'MENTES',
      hito: 'Perfeccionó el Banburismus junto a Alan Turing.'
    }
  ];

  constructor(
    public progreso: ProgresoService,
    private validador: ValidadorService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    if (this.progreso.nivelActual <= 5) {
      this.router.navigate(['/mapa']);
      return;
    }

    const palabras =
      this.progreso.fragmentos.length === 5
        ? [...this.progreso.fragmentos]
        : ['MENSAJE', 'CINCO', 'UN', 'PROTEGEN', 'MENTES'];

    const etiquetas = [
      'ARCHIVO 01 // AGNES',
      'ARCHIVO 02 // ELIZEBETH',
      'ARCHIVO 03 // GENEVIEVE',
      'ARCHIVO 04 // MAVIS',
      'ARCHIVO 05 // JOAN'
    ];
    const rotaciones = [-3, 2.5, -1.8, 3.2, -2.4];

    this.postIts = palabras.map((palabra, i) => ({
      id: i + 1,
      archivo: etiquetas[i] || `ARCHIVO 0${i + 1}`,
      palabra,
      rotacion: rotaciones[i] || 0
    }));
  }

  estaColocado(nota: PostItNota): boolean {
    return this.huecos.some(h => h?.id === nota.id);
  }

  iniciarArrastre(nota: PostItNota): void {
    this.postItArrastrado = nota;
    this.postItSeleccionado = nota;
  }

  permitirSoltar(event: DragEvent): void {
    event.preventDefault();
  }

  soltarEnHueco(indiceHueco: number, event: DragEvent): void {
    event.preventDefault();
    if (!this.postItArrastrado) return;
    this.ubicarNotaEnHueco(this.postItArrastrado, indiceHueco);
    this.postItArrastrado = null;
    this.postItSeleccionado = null;
  }

  pulsarPostIt(nota: PostItNota): void {
    if (this.estaColocado(nota) || this.misionCompletada) return;

    if (this.postItSeleccionado?.id === nota.id) {
      const libre = this.huecos.indexOf(null);
      if (libre !== -1) {
        this.ubicarNotaEnHueco(nota, libre);
      }
      this.postItSeleccionado = null;
    } else {
      this.postItSeleccionado = nota;
    }
  }

  pulsarHueco(indiceHueco: number): void {
    if (this.misionCompletada) return;

    if (this.postItSeleccionado) {
      this.ubicarNotaEnHueco(this.postItSeleccionado, indiceHueco);
      this.postItSeleccionado = null;
      return;
    }

    if (this.huecos[indiceHueco] !== null) {
      this.huecos[indiceHueco] = null;
      this.mensajeError = '';
    }
  }

  private ubicarNotaEnHueco(nota: PostItNota, indiceHueco: number): void {
    const indicePrevio = this.huecos.findIndex(h => h?.id === nota.id);
    if (indicePrevio !== -1) {
      this.huecos[indicePrevio] = null;
    }
    this.huecos[indiceHueco] = nota;
    this.mensajeError = '';
  }

  limpiarTablero(): void {
    this.huecos = [null, null, null, null, null];
    this.postItSeleccionado = null;
    this.postItArrastrado = null;
    this.mensajeError = '';
  }

  get fraseFormada(): string {
    return this.huecos.filter((h): h is PostItNota => h !== null).map(h => h.palabra).join(' ');
  }

  verificarOrden(): void {
    if (this.huecos.includes(null)) {
      this.mensajeError = 'Coloca los 5 post-its en el tablero antes de comprobar la frase.';
      return;
    }

    if (this.validador.verificarRespuesta(6, this.fraseFormada)) {
      this.mensajeError = '';

      // Animación de salida del tablero y entrada épica del clímax
      gsap.to('.board-stage', {
        opacity: 0,
        scale: 0.96,
        duration: 0.45,
        onComplete: () => {
          this.misionCompletada = true;
          this.cdr.detectChanges();
          this.ejecutarAnimacionEpica();
        }
      });
    } else {
      this.mensajeError =
        'Ese orden no forma la frase correcta. Reorganiza los post-its en los espacios numerados.';
      gsap.fromTo('.error-msg', { x: -8 }, { x: 0, duration: 0.3, ease: 'elastic.out(1, 0.3)' });
    }
  }

  private ejecutarAnimacionEpica(): void {
    const objetivo = this.fraseFormada;
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*';
    let iteracion = 0;

    // 1. Efecto descifrado tipo terminal sobre la frase maestra
    const intervalo = setInterval(() => {
      this.mensajeAnimado = objetivo
        .split('')
        .map((letra, idx) => {
          if (letra === ' ') return ' ';
          if (idx < iteracion) return objetivo[idx];
          return chars[Math.floor(Math.random() * chars.length)];
        })
        .join('');

      this.cdr.detectChanges();
      iteracion += 0.6;

      if (iteracion > objetivo.length) {
        this.mensajeAnimado = objetivo;
        this.cdr.detectChanges();
        clearInterval(intervalo);
      }
    }, 30);

    // 2. Entrada en cascada de la bóveda, los post-its ordenados, las tarjetas y el sello
    gsap.from('.epic-vault', {
      opacity: 0,
      y: 25,
      duration: 0.7,
      ease: 'power3.out'
    });

    gsap.from('.hero-postit', {
      y: -30,
      opacity: 0,
      scale: 0.85,
      duration: 0.5,
      stagger: 0.1,
      delay: 0.25,
      ease: 'back.out(1.7)'
    });

    gsap.from('.agent-card', {
      y: 25,
      opacity: 0,
      duration: 0.5,
      stagger: 0.1,
      delay: 0.55,
      ease: 'power2.out'
    });

    gsap.from('.epic-stamp', {
      scale: 2.6,
      opacity: 0,
      rotation: -20,
      duration: 0.45,
      delay: 1.0,
      ease: 'power4.in'
    });
  }

  reiniciarJuego(): void {
    this.progreso.reiniciar();
    this.router.navigate(['/']);
  }
}