import { Component, inject, Input, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { Router } from '@angular/router';
import { provideNativeDateAdapter } from '@angular/material/core';
import { SHARED_IMPORTS } from '../../shared/shared.imports';
import { AlumnosService } from '../../services/alumnos-service';
import { NotificationService } from '../../services/tools/notification-service';
import { DatosAlumno, ErroresFormulario } from '../../interfaces/usuarios.interfaces';
import { mensajeError } from '../../shared/mensaje-error';

@Component({
  selector: 'app-registro-alumnos',
  standalone: true,
  imports: [...SHARED_IMPORTS],
  providers: [provideNativeDateAdapter()],
  templateUrl: './registro-alumnos.html',
  styleUrl: './registro-alumnos.scss'
})
export class RegistroAlumnos implements OnInit {
  @Input() rol: string = '';
  @Input() datos_user: DatosAlumno = {} as DatosAlumno;

  private location = inject(Location);
  private router = inject(Router);
  private alumnosService = inject(AlumnosService);
  private notificationService = inject(NotificationService);

  public alumno: any = {};
  public errors: ErroresFormulario = {};
  public editar: boolean = false;
  public enviando: boolean = false;

  public hide_1: boolean = false;
  public hide_2: boolean = false;
  public inputType_1: string = 'password';
  public inputType_2: string = 'password';

  constructor() {}

  ngOnInit(): void {
    this.alumno = this.alumnosService.esquemaAlumno();
    this.alumno.rol = this.rol || 'alumno';

    // Modo edición: se copian los datos que llegan del padre
    if (this.datos_user && this.datos_user.id) {
      this.editar = true;
      this.alumno = {
        ...this.alumno,
        ...this.datos_user,
        fecha_nacimiento: this.aFechaLocal(this.datos_user.fecha_nacimiento),
        password: '',
        confirmar_password: ''
      };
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
    this.errors = this.alumnosService.validarAlumno(this.alumno, this.editar);

    if (Object.keys(this.errors).length > 0) {
      return;
    }

    if (this.alumno.password !== this.alumno.confirmar_password) {
      this.errors['confirmar_password'] = 'Las contraseñas no coinciden';
      this.notificationService.error('Las contraseñas no coinciden');
      this.alumno.password = '';
      this.alumno.confirmar_password = '';
      return;
    }

    const dataToSend = {
      ...this.alumno,
      rol: this.rol || 'alumno',
      curp: this.alumno.curp ? this.alumno.curp.toUpperCase() : '',
      rfc: this.alumno.rfc ? this.alumno.rfc.toUpperCase() : '',
      fecha_nacimiento: this.alumno.fecha_nacimiento instanceof Date
        ? this.formatearFecha(this.alumno.fecha_nacimiento)
        : this.alumno.fecha_nacimiento
    };

    this.enviando = true;
    this.alumnosService.registrarAlumno(dataToSend).subscribe({
      next: () => {
        this.enviando = false;
        this.notificationService.success('Alumno registrado correctamente');
        this.router.navigate(['/']);
      },
      error: (error) => {
        this.enviando = false;
        console.error('Error al registrar alumno:', error);
        this.notificationService.error(mensajeError(error, 'No se pudo registrar el alumno'));
      }
    });
  }

  // Petición PUT con los datos modificados
  public actualizar(): void {
    this.errors = this.alumnosService.validarAlumno(this.alumno, true);
    if (Object.keys(this.errors).length > 0) {
      return;
    }

    const dataToSend = {
      ...this.alumno,
      id: this.datos_user.id,
      curp: this.alumno.curp ? this.alumno.curp.toUpperCase() : '',
      rfc: this.alumno.rfc ? this.alumno.rfc.toUpperCase() : '',
      fecha_nacimiento: this.alumno.fecha_nacimiento instanceof Date
        ? this.formatearFecha(this.alumno.fecha_nacimiento)
        : this.alumno.fecha_nacimiento
    };
    // La contraseña no se edita en este formulario
    delete dataToSend.password;
    delete dataToSend.confirmar_password;
    delete dataToSend.user;

    this.alumnosService.actualizarAlumno(dataToSend).subscribe({
      next: (response) => {
        console.log('Alumno actualizado:', response);
        this.notificationService.success('Alumno actualizado correctamente');
        this.regresar();
      },
      error: (error) => {
        console.error('Error al actualizar alumno:', error);
        this.notificationService.error(mensajeError(error, 'No se pudo actualizar el alumno'));
      }
    });
  }

  public soloLetras(event: KeyboardEvent): void {
    // Permite letras, incluidas las acentuadas y la ñ, y espacios
    if (!/^[a-zA-ZáéíóúÁÉÍÓÚüÜñÑ ]$/.test(event.key)) {
      event.preventDefault();
    }
  }

  public soloNumeros(event: KeyboardEvent): void {
    const charCode = event.key.charCodeAt(0);
    // Permite únicamente dígitos del 0 al 9 (ASCII 48-57)
    if (charCode < 48 || charCode > 57) {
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
