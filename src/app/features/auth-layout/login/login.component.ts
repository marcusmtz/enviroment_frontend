import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { animate, style, transition, trigger } from '@angular/animations';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
  animations: [
    trigger('fadeIn', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(10px)' }),
        animate('300ms ease-out', style({ opacity: 1, transform: 'translateY(0)' }))
      ]),
      transition(':leave', [
        animate('200ms ease-in', style({ opacity: 0, transform: 'translateY(-10px)' }))
      ])
    ]),
    trigger('scaleIn', [
      transition(':enter', [
        style({ opacity: 0, transform: 'scale(0.95)' }),
        animate('300ms ease-out', style({ opacity: 1, transform: 'scale(1)' }))
      ])
    ])
  ]
})
export class LoginComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  // Estado del formulario
  username = signal('');
  password = signal('');
  remember = signal(false);
  showPassword = signal(false);
  loading = signal(false);
  success = signal(false);
  errorMessage = signal('');

  togglePassword() {
    this.showPassword.update(v => !v);
  }

  async onSubmit() {
    if (!this.username() || !this.password()) {
      this.errorMessage.set('Por favor ingresa usuario y contraseña');
      return;
    }

    this.loading.set(true);
    this.errorMessage.set('');

    this.authService.login({
      username: this.username(),
      password: this.password()
    }, this.remember()).subscribe({
      next: () => {
        this.loading.set(false);
        this.success.set(true);
        
        // Redirigir después de mostrar éxito
        setTimeout(() => {
          this.router.navigate(['/main']);
        }, 800);
      },
      error: (error) => {
        this.loading.set(false);
        console.error('Error en login', error);
        
        if (error.status === 401) {
          this.errorMessage.set('Usuario o contraseña incorrectos');
        } else if (error.status === 0) {
          this.errorMessage.set('No se pudo conectar con el servidor. Verifica que el backend esté ejecutándose.');
        } else {
          this.errorMessage.set(error.error?.message || 'Ocurrió un error al intentar iniciar sesión');
        }
      }
    });
  }
}
