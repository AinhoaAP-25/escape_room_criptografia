import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { ProgresoService } from '../services/progreso';

export const nivelGuard: CanActivateFn = (route) => {
  const progreso = inject(ProgresoService);
  const router = inject(Router);

  const nivelRequerido = Number(route.data['nivel'] || 1);

  if (progreso.nivelActual >= nivelRequerido) {
    return true;
  }

  return router.createUrlTree(['/mapa']);
};