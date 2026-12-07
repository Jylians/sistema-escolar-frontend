import { Component, inject, Input, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { Router } from '@angular/router';
import { provideNativeDateAdapter } from '@angular/material/core';
import { SHARED_IMPORTS } from '../../shared/shared.imports';
import { MaestrosService } from '../../services/maestros-service';
import { NotificationService } from '../../services/tools/notification-service';
import { DatosMaestro, ErroresFormulario } from '../../interfaces/usuarios.interfaces';
import { mensajeError } from '../../shared/mensaje-error';

@Component({
  selector: 'app-registro-maestros',
  standalone: true,
  imports: [...SHARED_IMPORTS],
  providers: [provideNativeDateAdapter()],
  templateUrl: './registro-maestros.html',
  styleUrl: './registro-maestros.scss'
})
export class RegistroMaestros implements OnInit {
  @Input() rol: string = '';
  @Input() datos_user: DatosMaestro = {} as DatosMaestro;

  private location = inject(Location);
  private router = inject(Router);
  private maestrosService = inject(MaestrosService);
  private notificationService = inject(NotificationService);

  public maestro: any = {};
  public errors: ErroresFormulario = {};
  public editar: boolean = false;

  public hide_1: boolean = false;
  public hide_2: boolean = false;
  public inputType_1: string = 'password';
  public inputType_2: string = 'password';

  public maxDate: Date = new Date();

  public areas_investigacion: string[] = [
    'Desarrollo Web',
    'Programación',
    'Bases de datos',
    'Redes',
    'Matemáticas'
  ];

  public materias: string[] = [
    'Aplicaciones Web',
    'Programación 1',
    'Bases de datos',
    'Tecnologías Web',
    'Minería de datos',
    'Desarrollo móvil',
    'Estructuras de datos',
    'Administración de redes',
    'Ingeniería de Software',
    'Administración de S.O.'
  ];

  constructor() {}

  ngOnInit(): void {
    this.maestro = this.maestrosService.esquemaMaestro();
    this.maestro.rol = this.rol || 'maestro';

    // Modo edición: se copian los datos que llegan del padre
    if (this.datos_user && this.datos_user.id) {
      this.editar = true;
      this.maestro = {
        ...this.maestro,
        ...this.datos_user,
        fecha_nacimiento: this.aFechaLocal(this.datos_user.fecha_nacimiento),
        password: '',
        confirmar_password: ''
      };
    }

    if (!Array.isArray(this.maestro.materias_array)) {
      this.maestro.materias_array = [];
    }
  }

  public regresar(): void {
    this.location.back();
  }

  public showPassword(): void {
    if (this.inputType_1 === 'password') {
      this.inputType_1 = 'text';
      this.hide_1 = true;
    } else {
      this.inputType_1 = 'password';
      this.hide_1 = false;
    }
  }

  public showPwdConfirmar(): void {
    if (this.inputType_2 === 'password') {
      this.inputType_2 = 'text';
      this.hide_2 = true;
    } else {
      this.inputType_2 = 'password';
      this.hide_2 = false;
    }
  }

  public registrar(): void {
    this.errors = {};
    this.errors = this.maestrosService.validarMaestro(this.maestro, this.editar);

    if (Object.keys(this.errors).length > 0) {
      return;
    }

    if (this.maestro.password !== this.maestro.confirmar_password) {
      this.errors['confirmar_password'] = 'Las contraseñas no coinciden';
      this.notificationService.error('Las contraseñas no coinciden');
      this.maestro.password = '';
      this.maestro.confirmar_password = '';
      return;
    }

    const dataToSend = {
      ...this.maestro,
      rol: this.rol || 'maestro',
      rfc: this.maestro.rfc ? this.maestro.rfc.toUpperCase() : '',
      fecha_nacimiento: this.maestro.fecha_nacimiento instanceof Date
        ? this.formatearFecha(this.maestro.fecha_nacimiento)
        : this.maestro.fecha_nacimiento
    };

    this.maestrosService.registrarMaestro(dataToSend).subscribe({
      next: () => {
        this.notificationService.success('Maestro registrado correctamente');
        this.router.navigate(['/']);
      },
      error: (error) => {
        console.error('Error al registrar maestro:', error);
        this.notificationService.error(mensajeError(error, 'Error al registrar el maestro'));
      }
    });
  }

  // Petición PUT con los datos modificados
  public actualizar(): void {
    this.errors = this.maestrosService.validarMaestro(this.maestro, true);
    if (Object.keys(this.errors).length > 0) {
      return;
    }

    const dataToSend = {
      ...this.maestro,
      id: this.datos_user.id,
      rfc: this.maestro.rfc ? this.maestro.rfc.toUpperCase() : '',
      fecha_nacimiento: this.maestro.fecha_nacimiento instanceof Date
        ? this.formatearFecha(this.maestro.fecha_nacimiento)
        : this.maestro.fecha_nacimiento
    };
    // La contraseña no se edita en este formulario
    delete dataToSend.password;
    delete dataToSend.confirmar_password;
    delete dataToSend.user;

    this.maestrosService.actualizarMaestro(dataToSend).subscribe({
      next: (response) => {
        console.log('Maestro actualizado:', response);
        this.notificationService.success('Maestro actualizado correctamente');
        this.regresar();
      },
      error: (error) => {
        console.error('Error al actualizar maestro:', error);
        this.notificationService.error(mensajeError(error, 'No se pudo actualizar el maestro'));
      }
    });
  }

  // Agrega o quita una materia de la lista seleccionada
  public checkboxChange(event: { checked: boolean }, materia: string): void {
    if (!Array.isArray(this.maestro.materias_array)) {
      this.maestro.materias_array = [];
    }

    if (event.checked) {
      if (!this.maestro.materias_array.includes(materia)) {
        this.maestro.materias_array.push(materia);
      }
    } else {
      this.maestro.materias_array = this.maestro.materias_array.filter((m: string) => m !== materia);
    }
  }

  public revisarSeleccion(materia: string): boolean {
    return this.maestro.materias_array?.includes(materia) ?? false;
  }

  public soloLetras(event: KeyboardEvent): void {
    if (!/^[a-zA-ZáéíóúÁÉÍÓÚüÜñÑ ]$/.test(event.key)) {
      event.preventDefault();
    }
  }

  private formatearFecha(fecha: Date): string {
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');
    return `${fecha.getFullYear()}-${mes}-${dia}`;
  }

  // Convierte "1985-03-12T00:00:00..." del backend a Date local para el datepicker
  private aFechaLocal(valor: any): Date | null {
    if (!valor) return null;
    const [anio, mes, dia] = String(valor).slice(0, 10).split('-').map(Number);
    return new Date(anio, mes - 1, dia);
  }
}
