import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ProgresoService {
  private readonly STORAGE_KEY = 'escape_room_cripto_progreso';

  nivelActual = 1;
  fragmentos: string[] = [];

  constructor() {
    this.cargarProgreso();
  }

  private cargarProgreso(): void {
    const guardado = sessionStorage.getItem(this.STORAGE_KEY);
    if (!guardado) return;

    try {
      const datos = JSON.parse(guardado);
      if (typeof datos.nivelActual === 'number') {
        this.nivelActual = datos.nivelActual;
      }
      if (Array.isArray(datos.fragmentos)) {
        this.fragmentos = datos.fragmentos;
      }
    } catch {
      sessionStorage.removeItem(this.STORAGE_KEY);
    }
  }

  private guardarProgreso(): void {
    sessionStorage.setItem(
      this.STORAGE_KEY,
      JSON.stringify({
        nivelActual: this.nivelActual,
        fragmentos: this.fragmentos
      })
    );
  }

  completarNivel(nivel: number, fragmento: string): void {
    if (!this.fragmentos.includes(fragmento)) {
      this.fragmentos.push(fragmento);
    }
    if (nivel >= this.nivelActual) {
      this.nivelActual = nivel + 1;
    }
    this.guardarProgreso();
  }

  reiniciar(): void {
    this.nivelActual = 1;
    this.fragmentos = [];
    sessionStorage.removeItem(this.STORAGE_KEY);
  }
}