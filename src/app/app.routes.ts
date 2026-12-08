import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { MapaRecorrido } from './components/mapa-recorrido/mapa-recorrido';
import { PruebaAgnes } from './pages/prueba-agnes/prueba-agnes';
import { PruebaElizebeth } from './pages/prueba-elizebeth/prueba-elizebeth';
import { PruebaGenevieve } from './pages/prueba-genevieve/prueba-genevieve';
import { PruebaMavis } from './pages/prueba-mavis/prueba-mavis';
import { PruebaJoan } from './pages/prueba-joan/prueba-joan';
import { Final } from './pages/final/final';
import { nivelGuard } from './guards/nivel-guard';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'mapa', component: MapaRecorrido },
  { path: 'prueba-1', component: PruebaAgnes },
  { path: 'prueba-2', component: PruebaElizebeth, canActivate: [nivelGuard], data: { nivel: 2 } },
  { path: 'prueba-3', component: PruebaGenevieve, canActivate: [nivelGuard], data: { nivel: 3 } },
  { path: 'prueba-4', component: PruebaMavis, canActivate: [nivelGuard], data: { nivel: 4 } },
  { path: 'prueba-5', component: PruebaJoan, canActivate: [nivelGuard], data: { nivel: 5 } },
  { path: 'final', component: Final, canActivate: [nivelGuard], data: { nivel: 6 } },
  { path: '**', redirectTo: '' }
];